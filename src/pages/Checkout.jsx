import { useEffect, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { Link, Navigate } from 'react-router-dom'
import site, { payWays, useLang, useTitle, wayName } from '../site.js'
import { code, describe, emailAddress, isBookable, money, phoneNumber, saveCalendar, setCart, suggestEmail, total, toPay, useCart, when } from '../booking.js'
import Lines from '../components/Lines.jsx'

const { coupons, emailOrders, payUrl, testPercent } = site.booking
const words = {
  en: {
    switch: '中文', title: 'Checkout', details: 'Your details', name: 'Your name', phone: 'Phone', email: 'Email',
    address: 'Where is the session?', addressHint: 'An address, or just the area for now', notes: 'Anything we should know? (optional)',
    notesHint: 'For example: ages, outfits, or different places for each session',
    errors: { name: 'Please enter your name.', phone: 'Please enter a US phone number with 10 digits, like (202) 555-0100.', email: 'Please enter an email address, like name@example.com.', address: 'Please tell us where the session is.' },
    summary: 'Your order', edit: 'Edit cart', total: 'Total', place: 'Place order', sending: 'Sending…',
    next: 'You pay nothing now. We’ll email you to confirm the time and arrange payment.',
    testing: (n) => `We’re testing online payment, so you pay only ${n}% of the price. This isn’t a confirmed booking. To book a real session, write to ${site.email}.`,
    meant: 'Did you mean', useIt: 'Yes, use it',
    ask: 'Do you have a coupon code?', no: 'No', yes: 'Yes', coupon: '10-digit coupon code', apply: 'Apply', checking: 'Checking…', less: 'Coupon', toPay: 'To pay',
    testCode: 'Internal testing only. This time isn’t booked.', testDone: 'Test order complete',
    applied: (sum) => `Your coupon is applied. You now pay ${sum}.`,
    couponErrors: {
      format: 'Please enter the 10-digit code, or choose No.', coupon: 'This code isn’t right, or it has already been used.',
      busy: 'Too many tries. Please wait a minute and try again.', other: 'We couldn’t check your code. Please try again.',
    },
    how: 'How would you like to pay?', card: 'Credit or debit card',
    manualNext: (way) => `Next, we’ll show you where to send your ${way} payment. Your time is final once your payment arrives and we email you to confirm. You can cancel for a full refund up to 7 days before your session. If we can’t make your time, we’ll also refund you in full.`,
    oneStep: 'Last step: send your payment', twoSteps: 'Two steps left', step1: '1. Send us your order', step2: (sum, way) => `Pay ${sum} with ${way}`, both: 'I’ve done both',
    payTo: 'Send to', amount: 'Amount', note: 'Write in the note', open: (way) => `Open ${way}`, by: 'Paying with', test: (n) => `${n}% payment test`,
    placed: 'We have your order. Please send your payment now to complete it.', paidIt: 'I’ve sent the payment',
    thanksPaid: 'Thank you for your payment!', soon: (email) => `We’ll check that your payment has arrived, and someone from our team will write to ${email} shortly to help you. Your time is final once we confirm it.`,
    pay: (sum) => `Pay ${sum}`, paying: 'Opening secure payment…',
    payNext: 'You’ll pay by card on Stripe’s secure page. You can cancel for a full refund up to 7 days before your session. If we can’t make your time, we’ll also refund you in full.',
    refused: {
      taken: 'Someone has just booked one of these times. Please edit your cart and choose another.',
      price: 'Our prices have just changed. Please refresh this page to see the new total.',
      other: `We couldn’t open the payment page, and you haven’t been charged. Please try again, or write to ${site.email}.`,
    },
    byEmail: 'This opens your email app with the order filled in. Press send there to finish.',
    failed: 'Your order didn’t go through. Please try again, or send it by email.', send: 'Send it by email',
    almost: 'One more step: send the email', almostText: `Your email app should be open with your order filled in. Press send there. If nothing opened, copy the order below and email it to ${site.email}.`,
    again: 'Open the email again', copy: 'Copy order', copied: 'Copied', copyFailed: 'Couldn’t copy. Select the text above instead.', sent: 'I’ve sent it',
    thanksSent: 'Thank you!', number: 'Order number', reply: (email) => `We’ll write to ${email} to confirm. Your time isn’t final until you hear from us.`,
    calendar: 'Add to calendar', requested: 'Requested', home: 'Back to home', subject: (n, name) => `Booking request ${n} from ${name}`,
  },
  zh: {
    switch: 'English', title: '结算', details: '您的信息', name: '您的姓名', phone: '电话', email: '邮箱',
    address: '拍摄地点', addressHint: '详细地址，或先写大概区域', notes: '还有什么需要我们知道？（选填）',
    notesHint: '例如：年龄、服装，或每次拍摄的不同地点',
    errors: { name: '请填写您的姓名。', phone: '请填写10位数字的美国电话号码，例如 (202) 555-0100。', email: '请填写正确的邮箱，例如 name@example.com。', address: '请填写拍摄地点。' },
    summary: '您的订单', edit: '修改购物车', total: '合计', place: '提交订单', sending: '正在提交…',
    next: '现在无需付款。我们会通过邮件与您确认时间并安排付款。',
    testing: (n) => `在线付款正在测试中，只会收取价格的 ${n}%，不构成正式预约。如需正式预约，请发邮件至 ${site.email}。`,
    meant: '您是不是想输入', useIt: '是，使用这个',
    ask: '您有优惠码吗？', no: '没有', yes: '有', coupon: '10位数字优惠码', apply: '使用', checking: '正在检查…', less: '优惠', toPay: '应付',
    testCode: '仅供内部测试，不会预约此时间。', testDone: '测试订单已完成',
    applied: (sum) => `优惠码已生效，现在只需支付 ${sum}。`,
    couponErrors: {
      format: '请输入10位数字优惠码，或选择“没有”。', coupon: '优惠码不正确，或已被使用。',
      busy: '尝试次数过多，请一分钟后再试。', other: '暂时无法检查优惠码，请重试。',
    },
    how: '选择付款方式', card: '信用卡或借记卡',
    manualNext: (way) => `下一步会显示 ${way} 收款信息。我们收到付款并发邮件确认后，时间才算最终定下。拍摄前7天及更早取消，可全额退款。如果我们无法安排您选的时间，也将全额退款。`,
    oneStep: '最后一步：付款', twoSteps: '还差两步', step1: '1. 发送订单', step2: (sum, way) => `用 ${way} 支付 ${sum}`, both: '两步都已完成',
    payTo: '收款账户', amount: '金额', note: '付款备注请填写', open: (way) => `打开 ${way}`, by: '付款方式', test: (n) => `付款测试，仅收 ${n}%`,
    placed: '我们已收到您的订单，请现在付款以完成预约。', paidIt: '我已付款',
    thanksPaid: '感谢您的付款！', soon: (email) => `我们会核实付款是否到账，工作人员很快会发邮件到 ${email} 为您服务。收到我们的确认后，时间才算最终定下。`,
    pay: (sum) => `支付 ${sum}`, paying: '正在打开安全付款页面…',
    payNext: '您将在 Stripe 的安全页面使用银行卡付款。拍摄前7天及更早取消，可全额退款。如果我们无法安排您选的时间，也将全额退款。',
    refused: {
      taken: '您选的时间刚刚被别人预约了。请修改购物车，另选时间。',
      price: '我们的价格刚刚有更新，请刷新页面查看新的合计。',
      other: `无法打开付款页面，您没有被扣款。请重试，或发邮件至 ${site.email}。`,
    },
    byEmail: '点击后会打开您的邮件应用，订单内容已经填好，请在那里点击发送。',
    failed: '订单没有提交成功。请重试，或通过邮件发送。', send: '通过邮件发送',
    almost: '还差一步：发送邮件', almostText: `您的邮件应用应该已经打开，订单内容已经填好，请点击发送。如果没有打开，请复制下面的内容，发送至 ${site.email}。`,
    again: '重新打开邮件', copy: '复制订单', copied: '已复制', copyFailed: '复制失败，请手动选中上面的文字。', sent: '我已发送',
    thanksSent: '谢谢！', number: '订单号', reply: (email) => `我们会发邮件到 ${email} 与您确认。收到确认后，时间才算最终定下。`,
    calendar: '添加到日历', requested: '待确认', home: '返回首页', subject: (n, name) => `预约申请 ${n}：${name}`,
  },
}
// Shows a US number as (202) 555-0100 while it is typed. Anything else is left as it is, to be marked wrong.
function formatPhone(text) {
  if (/[^\d\s().+-]/.test(text) || /^\s*\+(?!1|$)/.test(text)) return text
  const d = text.replace(/\D/g, '').replace(/^1(?=\d)/, '')
  if (d.length < 4 || d.length > 10) return d.length > 10 ? text : text.startsWith('+') ? text : d
  return `(${d.slice(0, 3)}) ${d.slice(3, 6)}${d.length > 6 ? `-${d.slice(6)}` : ''}`
}
const FIELDS = ['name', 'phone', 'email', 'address', 'notes']
const valid = {
  name: (v) => v,
  phone: phoneNumber,
  email: emailAddress,
  address: (v) => v,
}
// Kept until the tab is closed, so going back to the cart or to Stripe and back doesn't lose what was typed.
const DETAILS = 'blackice100-details'
let typed = {}
try { typed = JSON.parse(sessionStorage.getItem(DETAILS)) ?? {} } catch { /* Nothing saved. */ }
const keep = (name, value) => {
  typed[name] = value
  try { sessionStorage.setItem(DETAILS, JSON.stringify(typed)) } catch { /* Private mode: keep it in memory only. */ }
}

export default function Checkout() {
  const [zh, switchLang] = useLang()
  const t = words[zh ? 'zh' : 'en']
  const q = zh ? '?lang=zh' : ''
  const cart = useCart()
  const [number] = useState(() => code(6))
  const [wrong, setWrong] = useState([])
  const [state, setState] = useState('form') // form, sending, failed, email, topay, done
  const [refused, setRefused] = useState('')
  const [order, setOrder] = useState(null)
  const [copied, setCopied] = useState('')
  const [way, setWay] = useState(payWays.includes(typed.way) ? typed.way : payWays[0])
  const manual = way && way !== 'card'
  const [hasCode, setHasCode] = useState(Boolean(typed.coupon))
  const [coupon, setCoupon] = useState(null) // { code, and percent, amount or price } once checked
  const [couponState, setCouponState] = useState('') // checking, or what is wrong
  const sum = toPay(total(cart), coupon)
  const isTest = Boolean(coupon?.price) // For the studio's own testing: nothing is booked.
  const less = coupon?.percent ? `${coupon.percent}%` : money(Math.round((toPay(total(cart)) - sum) * 100) / 100)
  const [meant, setMeant] = useState(null) // { email, at }: a likely correction, and when it was shown
  const form = useRef(null)
  const title = useRef(null)
  useTitle(t.title)
  useEffect(() => {
    if (['email', 'topay', 'done'].includes(state)) {
      window.scrollTo(0, 0)
      title.current.focus({ preventScroll: true })
    }
  }, [state])

  // Coming back from Stripe with the back button can restore this page as it was left.
  useEffect(() => {
    const back = (e) => { if (e.persisted) setState((s) => (s === 'sending' ? 'form' : s)) }
    window.addEventListener('pageshow', back)
    return () => window.removeEventListener('pageshow', back)
  }, [])

  const openEmail = (o) => {
    window.location.href = `mailto:${site.email}?subject=${encodeURIComponent(o.subject)}&body=${encodeURIComponent(o.text.replaceAll('\n', '\r\n'))}`
  }
  const byEmail = (o) => { setState('email'); openEmail(o) }
  // Show the confirmation first: an empty cart would otherwise send the visitor back to the cart page.
  const finish = (next) => { flushSync(() => setState(next)); setCart([]); typed = {}; try { sessionStorage.removeItem(DETAILS) } catch { /* Private mode. */ } }

  const post = async (path, body) => {
    const res = await fetch(payUrl + path, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body), signal: AbortSignal.timeout(20000) })
    return res.json()
  }
  const badCoupon = (why) => {
    setCoupon(null)
    setCouponState(why)
    form.current.elements.coupon?.focus()
  }
  const applyCoupon = async () => {
    const digits = form.current.elements.coupon.value.replace(/\D/g, '')
    if (digits.length !== 10) return badCoupon('format')
    setCouponState('checking')
    try {
      const { error, ...off } = await post('coupon', { code: digits })
      if (error) return badCoupon(t.couponErrors[error] ? error : 'other')
      setCoupon({ code: digits, ...off })
      setCouponState('')
    } catch {
      badCoupon('other')
    }
  }
  const pay = async (d) => {
    setState('sending')
    setRefused('')
    try {
      const { url, error } = await post('', { ...d, items: cart, total: sum, coupon: coupon?.code, zh })
      if (url?.startsWith('https://checkout.stripe.com/')) {
        window.location.assign(url)
        return
      }
      if (error === 'coupon' || (coupon && error === 'busy')) badCoupon(error)
      else setRefused(t.refused[error] ? error : 'other')
    } catch {
      setRefused('other')
    }
    setState('form')
  }
  const submit = async (e) => {
    e.preventDefault()
    const d = Object.fromEntries(FIELDS.map((k) => [k, form.current.elements[k].value.trim()]))
    const bad = Object.keys(valid).filter((k) => !valid[k](d[k]))
    setWrong(bad)
    if (bad.length) {
      form.current.elements[bad[0]].focus()
      return
    }
    d.phone = phoneNumber(d.phone)
    d.email = emailAddress(d.email)
    // Give the visitor a chance to see the suggested address. Ordering again keeps the one they typed.
    const better = suggestEmail(d.email)
    if (better && (meant?.email !== better || Date.now() - meant.at < 1000)) {
      setMeant({ email: better, at: Date.now() })
      form.current.elements.email.focus()
      return
    }
    // The price changes, so show it before the visitor agrees to pay it.
    if (hasCode && !coupon) return applyCoupon()
    if (way === 'card') return pay(d)
    const colon = zh ? '：' : ': '
    const text = [
      `${t.number}${colon}${number}`, '',
      ...cart.map((item) => `• ${describe(item, zh).name}\n  ${when(item, zh)} (ET)\n  ${money(describe(item).price)}`), '',
      `${t.total}${colon}${money(total(cart))}`,
      ...(coupon ? [`${t.less}${colon}${coupon.code}, ${less}`] : []),
      ...(manual ? [`${t.by}${colon}${wayName(way, zh)}, ${money(sum)}${testPercent ? ` (${t.test(testPercent)})` : ''}`] : []), '',
      ...['name', 'phone', 'email', 'address'].map((k) => `${t[k].replace('?', '')}${colon}${d[k]}`),
      ...(d.notes ? ['', d.notes] : []),
    ].join('\n')
    const o = { ...d, items: cart, way: manual && way, test: isTest, sum, saved: toPay(total(cart)) - sum, text, subject: t.subject(number, d.name) }
    setOrder(o)
    if (!emailOrders || !manual) return byEmail(o)

    setState('sending')
    setRefused('')
    try {
      const { sent, error } = await post('order', { ...d, items: cart, total: sum, coupon: coupon?.code, way, number })
      if (error === 'coupon') {
        badCoupon(error)
        setState('form')
        return
      }
      if (t.refused[error]) {
        setRefused(error)
        setState('form')
        return
      }
      if (!sent) throw new Error('not sent')
      finish('topay')
    } catch {
      setState('failed')
    }
  }
  const copy = () => navigator.clipboard.writeText(order.text).then(() => setCopied('copied'), () => setCopied('copyFailed'))
  const addToCalendar = () => saveCalendar(order.items, { order: number, title: `${site.name} (${t.requested})`, address: order.address, zh })

  const wrap = (heading, content) => (
    <div className="page translated" lang={zh ? 'zh-CN' : 'en'}>
      <h1 ref={title} tabIndex={-1}><mark>{heading}</mark></h1>
      <button className="lang" lang={zh ? 'en' : 'zh-CN'} onClick={switchLang}>{t.switch}</button>
      {content}
    </div>
  )

  // Where to send a Zelle, Venmo or PayPal payment.
  const payBox = (step = '') => {
    const name = wayName(order.way, zh)
    const to = site.booking[order.way]
    // A PayPal.me name opens with the amount filled in; an email address has to be typed into PayPal's send page.
    const paypal = to.includes('@') ? 'https://www.paypal.com/myaccount/transfer/homepage' : `https://paypal.me/${to}/${order.sum.toFixed(2)}USD`
    const link = { venmo: `https://venmo.com/u/${to}`, paypal }[order.way]
    return (
      <section className="pay-to">
        <h2>{step}{t.step2(money(order.sum), name)}</h2>
        <dl>
          <dt>{t.payTo}</dt><dd>{order.way === 'venmo' && '@'}{to}</dd>
          <dt>{t.amount}</dt><dd>{money(order.sum)}</dd>
          <dt>{t.note}</dt><dd>{number}</dd>
        </dl>
        {link && <a className="button" href={link} target="_blank" rel="noreferrer">{t.open(name)}</a>}
      </section>
    )
  }

  if (state === 'topay') {
    return wrap(t.oneStep, (
      <div className="done narrow">
        <p>{t.placed}</p>
        {payBox()}
        <div className="finish"><button className="button clay" onClick={() => setState('done')}>{t.paidIt}</button></div>
      </div>
    ))
  }
  if (state === 'done') {
    return wrap(order.test ? t.testDone : order.way ? t.thanksPaid : t.thanksSent, (
      <div className="done narrow">
        {order.test ? <p className="testing">{t.testCode}</p> : <p>{order.way ? t.soon(order.email) : t.reply(order.email)}</p>}
        {order.way && testPercent > 0 && <p className="testing">{t.testing(testPercent)}</p>}
        <p>{t.number}: <strong>{number}</strong></p>
        <Lines items={order.items} zh={zh} heading="h2" />
        <p className="total">{t.total} <strong>{money(total(order.items))}</strong></p>
        {order.saved > 0 && <p>{t.less}: <strong>−{money(Math.round(order.saved * 100) / 100)}</strong></p>}
        {order.way && <p>{t.by}: <strong>{wayName(order.way, zh)}, {money(order.sum)}</strong></p>}
        <p>{t.address.replace('?', '')}: <strong>{order.address}</strong></p>
        <div className="finish">
          <Link className="arrow" to={`/${q}`}>{t.home}</Link>
          <button className="button" onClick={addToCalendar}>{t.calendar}</button>
        </div>
      </div>
    ))
  }
  if (state === 'email') {
    return wrap(order.way ? t.twoSteps : t.almost, (
      <div className="done narrow">
        {order.way && <h2>{t.step1}</h2>}
        <p>{t.almostText}</p>
        <div className="draft"><pre>{order.text}</pre></div>
        <p>
          <button className="text" onClick={() => openEmail(order)}>{t.again}</button>{' · '}
          <button className="text" onClick={copy}>{t.copy}</button> <span role="status">{t[copied]}</span>
        </p>
        {order.way && payBox('2. ')}
        <div className="finish"><button className="button clay" onClick={() => finish('done')}>{order.way ? t.both : t.sent}</button></div>
      </div>
    ))
  }
  if (!cart.length || !cart.every((item) => isBookable(item, cart))) return <Navigate replace to={`/cart${q}`} />

  const mark = (name, bad) => setWrong((w) => (bad === w.includes(name) ? w : bad ? [...w, name] : w.filter((k) => k !== name)))
  const typePhone = (e) => {
    const { value, selectionStart } = e.target
    // Leave the text alone while someone deletes or corrects the middle of it.
    if (value.length > (typed.phone ?? '').length && selectionStart === value.length) e.target.value = formatPhone(value)
    keep('phone', e.target.value)
    // Red as soon as the number is complete but wrong; back to normal as soon as it is right.
    if (phoneNumber(e.target.value)) mark('phone', false)
    else if (e.target.value.replace(/\D/g, '').length >= 10) mark('phone', true)
  }
  const typeEmail = (e) => {
    keep('email', e.target.value)
    setMeant(null)
    if (emailAddress(e.target.value)) mark('email', false)
  }
  const useMeant = () => {
    form.current.elements.email.value = meant.email
    keep('email', meant.email)
    mark('email', false)
    setMeant(null)
    form.current.elements.email.focus()
  }
  // Checks the phone number or email address when the visitor moves on, and tidies it.
  const leave = (e) => {
    const { name, value } = e.target
    if (!value.trim()) return
    const tidy = valid[name](value.trim())
    e.target.value = tidy || value.trim()
    keep(name, e.target.value)
    mark(name, !tidy)
    if (name === 'email') {
      const better = suggestEmail(value)
      setMeant((m) => (better ? (m?.email === better ? m : { email: better, at: Date.now() }) : null))
    }
  }
  const field = (name, props, Tag = 'input') => (
    <div>
      <label htmlFor={name}>{t[name]}</label>
      <Tag
        id={name}
        name={name}
        defaultValue={typed[name]}
        onChange={(e) => keep(name, e.target.value)}
        aria-invalid={wrong.includes(name)}
        aria-describedby={wrong.includes(name) ? `${name}-error` : undefined}
        {...props}
      />
      {wrong.includes(name) && <p className="error" id={`${name}-error`}>{t.errors[name]}</p>}
      {name === 'email' && <p className="meant" role="status">{meant && <>{t.meant} <strong>{meant.email}</strong>{zh ? '？' : '?'} <button type="button" className="text" onClick={useMeant}>{t.useIt}</button></>}</p>}
    </div>
  )
  return wrap(t.title, (
    <div className="checkout">
      <form ref={form} onSubmit={submit} noValidate>
        <h2>{t.details}</h2>
        {field('name', { autoComplete: 'name' })}
        {field('phone', { type: 'tel', autoComplete: 'tel', placeholder: '(202) 555-0100', onChange: typePhone, onBlur: leave })}
        {field('email', { type: 'email', autoComplete: 'email', placeholder: 'name@example.com', onChange: typeEmail, onBlur: leave })}
        {field('address', { autoComplete: 'street-address', placeholder: t.addressHint })}
        {field('notes', { rows: 3, placeholder: t.notesHint }, 'textarea')}
        {coupons && payUrl && (
          <fieldset className="ways coupon">
            <legend>{t.ask}</legend>
            {[false, true].map((yes) => (
              <label key={String(yes)}>
                <input type="radio" name="hasCode" checked={hasCode === yes} onChange={() => { setHasCode(yes); setCoupon(null); setCouponState(''); if (!yes) keep('coupon', '') }} />
                {yes ? t.yes : t.no}
              </label>
            ))}
            {hasCode && (
              <div className="code">
                <input
                  name="coupon" aria-label={t.coupon} placeholder={t.coupon} inputMode="numeric" autoComplete="off" maxLength={16} defaultValue={typed.coupon}
                  aria-invalid={Boolean(t.couponErrors[couponState])} aria-describedby="coupon-status"
                  onChange={(e) => { keep('coupon', e.target.value); setCoupon(null); setCouponState('') }}
                />
                <button type="button" className="button" disabled={couponState === 'checking' || Boolean(coupon)} onClick={applyCoupon}>{couponState === 'checking' ? t.checking : t.apply}</button>
              </div>
            )}
            <p id="coupon-status" role="status" className={t.couponErrors[couponState] ? 'error' : undefined}>{coupon ? t.applied(money(sum)) : t.couponErrors[couponState]}</p>
          </fieldset>
        )}
        {payWays.length > 1 && (
          <fieldset className="ways">
            <legend>{t.how}</legend>
            {payWays.map((w) => (
              <label key={w}>
                <input type="radio" name="way" value={w} checked={way === w} onChange={() => { setWay(w); keep('way', w); setRefused('') }} />
                {w === 'card' ? t.card : wayName(w, zh)}
              </label>
            ))}
          </fieldset>
        )}
        {way && testPercent > 0 && <p className="testing">{t.testing(testPercent)}</p>}
        {isTest && <p className="testing">{t.testCode}</p>}
        <p>{way === 'card' ? t.payNext : manual ? t.manualNext(wayName(way, zh)) : <>{t.next} {t.byEmail}</>}</p>
        <button className="button clay" disabled={state === 'sending'}>
          {way === 'card' ? (state === 'sending' ? t.paying : t.pay(money(sum))) : (state === 'sending' ? t.sending : t.place)}
        </button>
        <div role="alert">
          {refused && <p className="error">{t.refused[refused]}{refused === 'taken' && <> <Link to={`/cart${q}`}>{t.edit}</Link></>}</p>}
          {state === 'failed' && <p className="error">{t.failed} <button type="button" className="text" onClick={() => byEmail(order)}>{t.send}</button></p>}
        </div>
      </form>
      <aside>
        <h2>{t.summary}</h2>
        <Lines items={cart} zh={zh} />
        {coupon ? (
          <div className="sums">
            <p>{t.total} <span>{money(total(cart))}</span></p>
            <p>{t.less} <span>−{less}</span></p>
            <p className="total">{t.toPay} <strong>{money(sum)}</strong></p>
          </div>
        ) : <p className="total">{t.total} <strong>{money(total(cart))}</strong></p>}
        <Link to={`/cart${q}`}>{t.edit}</Link>
      </aside>
    </div>
  ))
}
