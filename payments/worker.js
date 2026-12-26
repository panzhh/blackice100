// A small Cloudflare Worker that takes card payments through Stripe Checkout.
//   POST /            { items, total, name, phone, email, address, notes, zh } -> { url } of Stripe's payment page
//   GET  /?session=ID -> { paid, number, email, total, items }
//   POST /order       { ...the same, number, way } -> { sent }: a Zelle, Venmo or PayPal order, emailed to the studio
//   POST /coupon      { code } -> { percent } or { amount }: what an unused coupon code takes off, or a test code's { price }
//   POST /stripe      Stripe calls this when a card payment is finished, so the studio is emailed
// Orders may carry a `coupon` code. Codes live in the DB database and work once (see scripts/coupons.js).
// A test code sets a tiny price for the studio's own testing: it keeps working, and its orders book nothing.
// It holds the Stripe and Resend keys and works out prices itself from the website's own site.json.
// Paid bookings are remembered by Stripe: each payment carries `day_2027-02-14: "9-11"` for its hours.
import { bookingRules, code, money, phoneNumber } from '../src/rules.js'

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const WAYS = { zelle: 'Zelle', venmo: 'Venmo', paypal: 'PayPal' }
const DAY = /^\d{4}-\d\d-\d\d$/
class Refused extends Error {}

export default {
  async fetch(request, env, ctx) {
    const path = new URL(request.url).pathname
    if (path === '/stripe' && request.method === 'POST') return finished(request, env)
    const origin = request.headers.get('Origin')
    if (!env.ORIGINS.split(' ').includes(origin)) return new Response('Not allowed', { status: 403 })
    const headers = { 'Access-Control-Allow-Origin': origin, 'Access-Control-Allow-Headers': 'Content-Type', Vary: 'Origin', 'Cache-Control': 'no-store' }
    const reply = (body, status = 200) => Response.json(body, { status, headers })
    try {
      if (request.method === 'OPTIONS') return new Response(null, { headers })
      if (request.method === 'GET') return reply(await receipt(new URL(request.url).searchParams.get('session') ?? '', env, ctx))
      if (request.method === 'POST') {
        const body = await request.json().catch(() => null)
        // Also stops anyone from guessing coupon codes.
        if (path !== '/' || body?.coupon) {
          const { success } = await env.LIMIT.limit({ key: `${path} ${request.headers.get('CF-Connecting-IP')}` })
          if (!success) return reply({ error: 'busy' }, 429)
        }
        if (path === '/coupon') {
          const { percent, amount, price } = await findCoupon(body?.code, env)
          return reply(price ? { price } : percent ? { percent } : { amount })
        }
        return reply(path === '/order' ? await placeOrder(body, env) : await checkout(body, origin, env))
      }
      return reply({ error: 'method' }, 405)
    } catch (e) {
      if (e instanceof Refused) return reply({ error: e.message }, 409)
      console.error(e)
      return reply({ error: 'server' }, 502)
    }
  },
}

// Checks an order against the live website and what is already paid for.
async function check(order, env) {
  const res = await fetch(`${env.SITE}?t=${Date.now()}`)
  if (!res.ok) throw new Error(`site.json: ${res.status}`)
  const site = await res.json()
  const rules = bookingRules(site)
  const { describe, isBookable, total, toPay } = rules

  const text = (key, max) => (typeof order?.[key] === 'string' ? order[key].trim().slice(0, max) : '')
  const who = { name: text('name', 200), phone: phoneNumber(text('phone', 50)), email: text('email', 200), address: text('address', 500), notes: text('notes', 500) }
  if (!who.name || !who.phone || !who.address || !EMAIL.test(who.email)) throw new Refused('details')
  if (!Array.isArray(order.items) || !order.items.length || order.items.length > 10) throw new Refused('cart')
  const items = order.items.map((o, i) => ({ id: String(o?.id ?? i).slice(0, 20), service: o?.service, option: o?.option, date: o?.date, start: o?.start, extra: o?.extra ?? 0 }))
  for (const item of items) {
    const d = describe(item)
    if (!d || !DAY.test(item.date) || typeof item.start !== 'number' || !Number.isInteger(item.extra) || item.extra < 0 || item.extra > d.maxExtra) throw new Refused('cart')
  }
  if (new Set(items.map((o) => o.id)).size !== items.length) throw new Refused('cart')
  // A repeated Zelle, Venmo or PayPal order may use its own coupon again.
  const coupon = order.coupon ? await findCoupon(order.coupon, env, order.way && order.number) : null
  // The visitor must pay exactly what the page showed them.
  const sum = toPay(total(items), coupon)
  if (sum !== order.total) throw new Refused('price')
  if (!items.every((item) => isBookable(item, items))) throw new Refused('taken')
  const taken = await paidHours([...new Set(items.map((o) => o.date))], env)
  if (!items.every((item) => isBookable(item, [...items, ...taken]))) throw new Refused('taken')
  const less = coupon && `Coupon ${coupon.code}: ${isTest(coupon) ? `test price ${money(sum)} instead of` : `${coupon.percent ? `${coupon.percent}%` : money(coupon.amount)} off`} ${money(total(items))}`
  return { site, who, items, rules, coupon, sum, less }
}

async function checkout(order, origin, env) {
  const { site, who, items, rules: { describe, toPay, total, when }, coupon, sum, less } = await check(order, env)
  const test = isTest(coupon)
  if (coupon && !test) await freeCoupon(coupon, env)
  const zh = order.zh === true
  const number = code(6)
  const days = {}
  for (const item of items) {
    const key = `day_${item.date}`
    days[key] = [days[key], `${item.start}-${item.start + describe(item).hours}`].filter(Boolean).join(' ')
  }
  const booked = Object.fromEntries(items.map((item, i) => [`booking_${i + 1}`, `${describe(item).name}, ${when(item)} (ET)`]))
  const lang = zh ? '&lang=zh' : ''
  // Each booking carries its share of the coupon; the last one takes the odd cent.
  const cents = items.map((item) => Math.round(sum * 100 * describe(item).price / total(items)))
  cents[cents.length - 1] += Math.round(sum * 100) - cents.reduce((a, b) => a + b, 0)
  const session = await stripe('checkout/sessions', env, {
    mode: 'payment',
    allowed_payment_method_types: ['card'],
    locale: zh ? 'zh' : 'en',
    branding_settings: { display_name: site.name },
    customer_email: who.email,
    line_items: items.map((item, i) => ({
      quantity: 1,
      price_data: {
        currency: 'usd',
        unit_amount: cents[i],
        product_data: { name: describe(item, zh).name, description: `${when(item, zh)} (ET)${coupon ? (zh ? '，已使用优惠码' : ', coupon applied') : ''}` },
      },
    })),
    custom_text: { submit: { message: site.booking.testPercent ? (zh ? '在线付款测试中，本次付款不构成正式预约。' : 'We’re testing online payment. This isn’t a confirmed booking.') : zh ? '拍摄前7天及更早取消，可全额退款。如果我们无法安排您选的时间，也将全额退款。' : 'You can cancel for a full refund up to 7 days before your session. If we can’t make your time, we’ll also refund you in full.' } },
    // Half an hour is the shortest Stripe allows; the extra minute covers slow clocks.
    expires_at: Math.floor(Date.now() / 1000) + 31 * 60,
    success_url: `${origin}/paid/?session={CHECKOUT_SESSION_ID}${lang}`,
    cancel_url: `${origin}/checkout/${zh ? '?lang=zh' : ''}`,
    client_reference_id: number,
    metadata: { order: number, ...(test && { test: 'yes' }), ...(coupon && { coupon: coupon.code, saved: Math.round((toPay(total(items)) - sum) * 100) / 100 }), ...Object.fromEntries(items.map((item, i) => [`item_${i + 1}`, JSON.stringify(item)])) },
    // What the studio sees in Stripe for each payment.
    payment_intent_data: {
      description: `${test ? `${TESTING}: ` : site.booking.testPercent ? 'TEST ' : ''}Order ${number}: ${Object.values(booked).join('; ')}`.slice(0, 900),
      receipt_email: who.email,
      metadata: { order: number, ...booked, ...who, ...(!test && days), ...(less && { coupon: less }) },
    },
  })
  if (coupon && !test) {
    const { meta } = await env.DB.prepare('UPDATE coupons SET session = ? WHERE code = ? AND used_by IS NULL AND session IS ?').bind(session.id, coupon.code, coupon.session).run()
    // Someone else used the code in the same moment.
    if (!meta.changes) {
      await stripe(`checkout/sessions/${session.id}/expire`, env, {})
      throw new Refused('coupon')
    }
  }
  return { url: session.url }
}

const isTest = (coupon) => Boolean(coupon?.price)
const TESTING = 'INTERNAL TESTING ONLY'
const NOT_BOOKED = [TESTING, 'This is not a real booking, and the time is not blocked.', '']
async function findCoupon(code, env, order) {
  const row = /^\d{10}$/.test(code) && await env.DB.prepare('SELECT * FROM coupons WHERE code = ?').bind(String(code)).first()
  if (!row || (row.used_by && row.used_by !== order)) throw new Refused('coupon')
  return row
}
// A code can be on one unfinished Stripe page at a time: using it again closes the earlier page.
async function freeCoupon({ code, session }, env) {
  if (!session) return
  const { status, metadata } = await stripe(`checkout/sessions/${session}`, env)
  if (status === 'open') await stripe(`checkout/sessions/${session}/expire`, env, {})
  if (status === 'complete') {
    await useCoupon(code, metadata.order, env)
    throw new Refused('coupon')
  }
}
const useCoupon = (code, order, env) => env.DB.prepare('UPDATE coupons SET used_by = ?, used_at = ? WHERE code = ? AND used_by IS NULL').bind(order, new Date().toISOString().slice(0, 10), code).run()

// Hours already paid for on these days. Refunded payments free their time again.
async function paidHours(days, env) {
  const expand = ['data.latest_charge']
  const lists = await Promise.all([
    ...days.map((day) => stripe('payment_intents/search', env, null, { query: `status:"succeeded" AND -metadata["day_${day}"]:null`, limit: 100, expand })),
    // Stripe's search can lag by a minute or more, so the latest payments are listed directly as well.
    stripe('payment_intents', env, null, { created: { gte: Math.floor(Date.now() / 1000) - 3600 }, limit: 100, expand }),
  ])
  return lists.flatMap((l) => l.data)
    .filter((p) => p.status === 'succeeded' && !p.latest_charge?.refunded)
    .flatMap((p) => days.flatMap((date) => (p.metadata[`day_${date}`] ?? '').split(' ').filter(Boolean).map((range) => {
      const [start, end] = range.split('-').map(Number)
      return { date, start, hours: end - start }
    })))
}

async function placeOrder(order, env) {
  const way = Object.hasOwn(WAYS, order?.way ?? '') && WAYS[order.way]
  if (!way || !/^[A-Z2-9]{6}$/.test(order.number)) throw new Refused('details')
  const { site, who, items, rules: { describe, when }, coupon, sum, less } = await check(order, env)
  const bookings = items.map((item) => `• ${describe(item).name}, ${when(item)} (ET), ${money(describe(item).price)}`)
  if (!site.booking[order.way]) throw new Refused('details')
  const testing = isTest(coupon)
  const fresh = coupon && !testing && !coupon.used_by
  if (fresh) {
    await freeCoupon(coupon, env)
    if (!(await useCoupon(coupon.code, order.number, env)).meta.changes) throw new Refused('coupon')
  }
  const test = site.booking.testPercent ? 'TEST ' : ''
  await sendEmail(env, {
    subject: `${testing ? `${TESTING}: ` : test}New order ${order.number}: ${way}, ${money(sum)}`,
    who,
    lines: [...(testing ? NOT_BOOKED : []), `${test}Order ${order.number}`, `The customer was asked to send ${money(sum)} with ${way}, with ${order.number} in the note.`, `Check that the money arrived in ${way}, then email the customer to confirm.`, '',
      ...bookings, ...(less ? [less] : [])],
  }).catch(async (e) => {
    // The order didn't go through, so the code must still work.
    if (fresh) await env.DB.prepare('UPDATE coupons SET used_by = NULL, used_at = NULL WHERE code = ? AND used_by = ?').bind(coupon.code, order.number).run()
    throw e
  })
  return { sent: true }
}

// Stripe's message is only a nudge: the payment is looked up in Stripe, so a made-up message does nothing.
async function finished(request, env) {
  const event = await request.json().catch(() => null)
  const id = event?.data?.object?.id ?? event?.related_object?.id
  try {
    await receipt(typeof id === 'string' ? id : '', env)
    return new Response('ok')
  } catch (e) {
    if (e instanceof Refused) return new Response('ignored')
    console.error(e)
    return new Response('try again', { status: 500 })
  }
}

// Emails the studio about a card payment. Stripe and the customer's page can both ask for this, and Resend sends
// one email per session and day, so a payment page opened again later must not send another.
async function tellStudio(s, env) {
  if (s.created < Date.now() / 1000 - 23 * 3600) return
  const { description = '', metadata: m = {} } = s.payment_intent ?? {}
  const test = description.startsWith('TEST ') ? 'TEST ' : ''
  const total = money(s.amount_total / 100)
  const testing = s.metadata.test === 'yes'
  const who = { ...m, email: m.email ?? s.customer_details?.email ?? s.customer_email }
  await sendEmail(env, {
    subject: `${testing ? `${TESTING}: ` : ''}Paid by ${(who.name ?? who.email).replace(/\s+/g, ' ')}`,
    who,
    lines: [...(testing ? NOT_BOOKED : []), `${test}Order ${s.metadata.order}`, `${total} was paid by card. The payment is in Stripe.`, '',
      ...Object.keys(m).filter((k) => k.startsWith('booking_')).sort().map((k) => `• ${m[k]}`), ...(m.coupon ? [m.coupon] : [])],
  }, s.id)
}

async function sendEmail(env, { subject, who, lines }, key) {
  if (!env.RESEND_KEY) throw new Error('RESEND_KEY is not set')
  const text = [...lines, '', ...[['Name', 'name'], ['Phone', 'phone'], ['Email', 'email'], ['Where', 'address'], ['Notes', 'notes']].filter(([, k]) => who[k]).map(([label, k]) => `${label}: ${who[k]}`)].join('\n')
  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${env.RESEND_KEY}`, 'Content-Type': 'application/json', 'User-Agent': 'order-mailer/1.0', ...(key && { 'Idempotency-Key': key }) },
    body: JSON.stringify({ from: env.MAIL_FROM, to: [env.MAIL_TO], reply_to: who.email, subject, text }),
  })
  // 409: this email has been sent, or is being sent right now.
  if (!res.ok && !(key && res.status === 409)) throw new Error(`Resend: ${res.status} ${await res.text()}`)
}

async function receipt(id, env, ctx) {
  if (!/^cs_(test|live)_\w+$/.test(id)) throw new Refused('session')
  const s = await stripe(`checkout/sessions/${id}`, env, null, { expand: ['payment_intent'] })
  if (s.payment_status !== 'paid') return { paid: false }
  // The customer's page doesn't wait for the email, and still works if it fails.
  const told = Promise.all([s.metadata.coupon && !s.metadata.test && useCoupon(s.metadata.coupon, s.metadata.order, env), tellStudio(s, env)])
  if (ctx) ctx.waitUntil(told.catch((e) => console.error(e)))
  else await told
  return {
    paid: true,
    number: s.metadata.order,
    email: s.customer_details?.email ?? s.customer_email,
    total: s.amount_total / 100,
    test: s.metadata.test === 'yes',
    saved: Number(s.metadata.saved ?? 0),
    items: Object.keys(s.metadata).filter((k) => k.startsWith('item_')).map((k) => JSON.parse(s.metadata[k])),
  }
}

// Stripe takes form fields such as line_items[0][price_data][currency].
function form(value, name, out = new URLSearchParams()) {
  if (value !== null && typeof value === 'object') for (const [k, v] of Object.entries(value)) form(v, name ? `${name}[${k}]` : k, out)
  else if (value !== undefined && value !== '') out.append(name, value)
  return out
}
async function stripe(path, env, body, query) {
  const res = await fetch(`https://api.stripe.com/v1/${path}${query ? `?${form(query)}` : ''}`, {
    method: body ? 'POST' : 'GET',
    headers: { Authorization: `Bearer ${env.STRIPE_KEY}`, 'Stripe-Version': '2026-12-16.endive' },
    body: body ? form(body) : undefined,
  })
  const data = await res.json()
  // Stripe's message helps in the logs but is never shown to visitors.
  if (!res.ok) throw new Error(`Stripe ${path}: ${res.status} ${data.error?.message}`)
  return data
}
