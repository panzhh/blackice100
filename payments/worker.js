// A small Cloudflare Worker that takes card payments through Stripe Checkout.
//   POST /            { items, total, name, phone, email, address, notes, zh } -> { url } of Stripe's payment page
//   GET  /?session=ID -> { paid, number, email, total, items }
// It holds the Stripe key and works out prices itself from the website's own site.json.
// Paid bookings are remembered by Stripe: each payment carries `day_2027-02-14: "9-11"` for its hours.
import { bookingRules, code } from '../src/rules.js'

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const DAY = /^\d{4}-\d\d-\d\d$/
class Refused extends Error {}

export default {
  async fetch(request, env) {
    const origin = request.headers.get('Origin')
    if (!env.ORIGINS.split(' ').includes(origin)) return new Response('Not allowed', { status: 403 })
    const headers = { 'Access-Control-Allow-Origin': origin, 'Access-Control-Allow-Headers': 'Content-Type', Vary: 'Origin', 'Cache-Control': 'no-store' }
    const reply = (body, status = 200) => Response.json(body, { status, headers })
    try {
      if (request.method === 'OPTIONS') return new Response(null, { headers })
      if (request.method === 'GET') return reply(await receipt(new URL(request.url).searchParams.get('session') ?? '', env))
      if (request.method === 'POST') return reply(await checkout(await request.json().catch(() => null), origin, env))
      return reply({ error: 'method' }, 405)
    } catch (e) {
      if (e instanceof Refused) return reply({ error: e.message }, 409)
      console.error(e)
      return reply({ error: 'server' }, 502)
    }
  },
}

async function checkout(order, origin, env) {
  const res = await fetch(`${env.SITE}?t=${Date.now()}`)
  if (!res.ok) throw new Error(`site.json: ${res.status}`)
  const site = await res.json()
  const { describe, due, isBookable, total, when } = bookingRules(site)

  const text = (key, max) => (typeof order?.[key] === 'string' ? order[key].trim().slice(0, max) : '')
  const who = { name: text('name', 200), phone: text('phone', 50), email: text('email', 200), address: text('address', 500), notes: text('notes', 500) }
  if (!who.name || !who.phone || !who.address || !EMAIL.test(who.email)) throw new Refused('details')
  if (!Array.isArray(order.items) || !order.items.length || order.items.length > 10) throw new Refused('cart')
  const items = order.items.map((o, i) => ({ id: String(o?.id ?? i).slice(0, 20), service: o?.service, option: o?.option, date: o?.date, start: o?.start, extra: o?.extra ?? 0 }))
  for (const item of items) {
    const d = describe(item)
    if (!d || !DAY.test(item.date) || !Number.isInteger(item.start) || !Number.isInteger(item.extra) || item.extra < 0 || item.extra > d.maxExtra) throw new Refused('cart')
  }
  if (new Set(items.map((o) => o.id)).size !== items.length) throw new Refused('cart')
  // The visitor must pay exactly what the page showed them.
  if (due(total(items)) !== order.total) throw new Refused('price')
  if (!items.every((item) => isBookable(item, items))) throw new Refused('taken')
  const taken = await paidHours([...new Set(items.map((o) => o.date))], env)
  if (!items.every((item) => isBookable(item, [...items, ...taken]))) throw new Refused('taken')

  const zh = order.zh === true
  const number = code(6)
  const days = {}
  for (const item of items) {
    const key = `day_${item.date}`
    days[key] = [days[key], `${item.start}-${item.start + describe(item).hours}`].filter(Boolean).join(' ')
  }
  const booked = Object.fromEntries(items.map((item, i) => [`booking_${i + 1}`, `${describe(item).name}, ${when(item)} (ET)`]))
  const lang = zh ? '&lang=zh' : ''
  const session = await stripe('checkout/sessions', env, {
    mode: 'payment',
    allowed_payment_method_types: ['card'],
    locale: zh ? 'zh' : 'en',
    branding_settings: { display_name: site.name },
    customer_email: who.email,
    line_items: items.map((item) => ({
      quantity: 1,
      price_data: {
        currency: 'usd',
        unit_amount: Math.round(due(describe(item).price) * 100),
        product_data: { name: describe(item, zh).name, description: `${when(item, zh)} (ET)` },
      },
    })),
    custom_text: { submit: { message: site.booking.testPercent ? (zh ? '在线付款测试中，本次付款不构成正式预约。' : 'We’re testing online payment. This isn’t a confirmed booking.') : zh ? '拍摄前7天及更早取消，可全额退款。如果我们无法安排您选的时间，也将全额退款。' : 'You can cancel for a full refund up to 7 days before your session. If we can’t make your time, we’ll also refund you in full.' } },
    // Half an hour is the shortest Stripe allows; the extra minute covers slow clocks.
    expires_at: Math.floor(Date.now() / 1000) + 31 * 60,
    success_url: `${origin}/paid/?session={CHECKOUT_SESSION_ID}${lang}`,
    cancel_url: `${origin}/checkout/${zh ? '?lang=zh' : ''}`,
    client_reference_id: number,
    metadata: { order: number, ...Object.fromEntries(items.map((item, i) => [`item_${i + 1}`, JSON.stringify(item)])) },
    // What the studio sees in Stripe for each payment.
    payment_intent_data: {
      description: `${site.booking.testPercent ? 'TEST ' : ''}Order ${number}: ${Object.values(booked).join('; ')}`.slice(0, 900),
      receipt_email: who.email,
      metadata: { order: number, ...booked, ...who, ...days },
    },
  })
  return { url: session.url }
}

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

async function receipt(id, env) {
  if (!/^cs_(test|live)_\w+$/.test(id)) throw new Refused('session')
  const s = await stripe(`checkout/sessions/${id}`, env)
  if (s.payment_status !== 'paid') return { paid: false }
  return {
    paid: true,
    number: s.metadata.order,
    email: s.customer_details?.email ?? s.customer_email,
    total: s.amount_total / 100,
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
