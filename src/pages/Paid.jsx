import { useEffect, useState } from 'react'
import { Link, Navigate, useSearchParams } from 'react-router-dom'
import site, { useLang, useTitle } from '../site.js'
import { describe, money, saveCalendar, setCart, useCart, when } from '../booking.js'
import { DETAILS, sendOrder } from '../orderEmail.js'
import Lines from '../components/Lines.jsx'

const words = {
  en: {
    switch: '中文', wait: 'Checking your payment…', thanks: site.booking.testPercent ? 'Test payment complete' : 'Thank you! You’re booked.', number: 'Order number', total: 'Paid',
    testing: `We’re testing online payment, so this isn’t a confirmed booking. To book a real session, write to ${site.email}.`,
    reply: (email) => `Your payment went through. We’ll write to ${email} about your session. You can cancel for a full refund up to 7 days before your session. If we can’t make your time, we’ll also refund you in full.`,
    calendar: 'Add to calendar', home: 'Back to home',
    unpaid: 'Your payment isn’t finished', unpaidText: 'You haven’t been charged. Your cart is still here.', back: 'Back to checkout',
    unsure: 'We couldn’t load your confirmation', unsureText: `If you finished paying, your booking is safe and you don’t need to pay again. Please try again, or write to ${site.email}.`, retry: 'Try again',
  },
  zh: {
    switch: 'English', wait: '正在确认您的付款…', thanks: site.booking.testPercent ? '测试付款成功' : '谢谢！预约成功。', number: '订单号', total: '已付款',
    testing: `在线付款正在测试中，本次付款不构成正式预约。如需正式预约，请发邮件至 ${site.email}。`,
    reply: (email) => `付款已成功。我们会发邮件到 ${email} 与您沟通拍摄细节。拍摄前7天及更早取消，可全额退款。如果我们无法安排您选的时间，也将全额退款。`,
    calendar: '添加到日历', home: '返回首页',
    unpaid: '付款尚未完成', unpaidText: '您还没有被扣款，购物车内容仍然保留。', back: '返回结算',
    unsure: '无法显示您的预约信息', unsureText: `如果您已完成付款，预约已经保存，无需再次付款。请重试，或发邮件至 ${site.email}。`, retry: '重试',
  },
}

// Tells the studio about a card payment, once. The payment itself is always recorded in Stripe.
const told = new Set()
async function tellStudio(session, order) {
  const flag = `blackice100-told-${session}`
  if (!site.booking.formKey || told.has(session)) return
  told.add(session)
  let typed = {}
  try {
    if (localStorage.getItem(flag)) return
    typed = JSON.parse(sessionStorage.getItem(DETAILS)) ?? {}
  } catch { /* Private mode. */ }
  const test = site.booking.testPercent ? 'TEST ' : ''
  const text = [
    `${test}Order ${order.number}: ${money(order.total)} paid by card`, '',
    ...order.items.map((item) => `• ${describe(item)?.name}\n  ${when(item)} (ET)\n  ${money(describe(item)?.price ?? 0)}`), '',
    `Email: ${order.email}`,
    ...[['Name', 'name'], ['Phone', 'phone'], ['Where', 'address'], ['Notes', 'notes']].filter(([, k]) => typed[k]).map(([label, k]) => `${label}: ${typed[k]}`),
    '', `The payment is in Stripe under order ${order.number}.`,
  ].join('\n')
  try {
    await sendOrder({ subject: `${test}Paid by card: order ${order.number}`, name: typed.name || order.email, email: order.email, text })
    localStorage.setItem(flag, '1')
  } catch { told.delete(session) }
}

// Stripe sends the visitor here after paying.
export default function Paid() {
  const [zh, switchLang] = useLang()
  const t = words[zh ? 'zh' : 'en']
  const q = zh ? '?lang=zh' : ''
  const session = useSearchParams()[0].get('session')
  const cart = useCart()
  const [tries, setTries] = useState(0)
  const [order, setOrder] = useState(null)
  const state = !order ? 'wait' : order.failed ? 'unsure' : order.paid ? 'thanks' : 'unpaid'
  useTitle(t[state])

  useEffect(() => {
    let stale = false
    setOrder(null)
    fetch(`${site.booking.payUrl}?session=${encodeURIComponent(session)}`, { signal: AbortSignal.timeout(20000) })
      .then(async (res) => ({ ...await res.json(), failed: !res.ok }))
      .catch(() => ({ failed: true }))
      .then((o) => { if (!stale) setOrder(o) })
    return () => { stale = true }
  }, [session, tries])

  useEffect(() => { if (order?.paid) tellStudio(session, order) }, [order, session])

  // Only take out what was paid for: something new may have been added since.
  useEffect(() => {
    const paid = order?.paid ? order.items.map((o) => o.id) : []
    if (cart.some((o) => paid.includes(o.id))) setCart(cart.filter((o) => !paid.includes(o.id)))
  }, [order, cart])

  if (!session || !site.booking.payUrl) return <Navigate replace to={`/cart${q}`} />
  return (
    <div className="page translated" lang={zh ? 'zh-CN' : 'en'}>
      <h1 role="status"><mark>{t[state]}</mark></h1>
      <button className="lang" lang={zh ? 'en' : 'zh-CN'} onClick={switchLang}>{t.switch}</button>
      <div className="done narrow">
        {state === 'thanks' && (
          <>
            <p>{t.number}: <strong>{order.number}</strong></p>
            <p>{site.booking.testPercent ? t.testing : t.reply(order.email)}</p>
            <Lines items={order.items} zh={zh} heading="h2" />
            <p className="total">{t.total} <strong>{money(order.total)}</strong></p>
            <div className="finish">
              <Link className="arrow" to={`/${q}`}>{t.home}</Link>
              <button className="button" onClick={() => saveCalendar(order.items, { order: order.number, title: site.name, paid: true, zh })}>{t.calendar}</button>
            </div>
          </>
        )}
        {state === 'unpaid' && (
          <>
            <p>{t.unpaidText}</p>
            <div className="finish"><Link className="button clay" to={`/checkout${q}`}>{t.back}</Link></div>
          </>
        )}
        {state === 'unsure' && (
          <>
            <p>{t.unsureText}</p>
            <div className="finish"><button className="button clay" onClick={() => setTries(tries + 1)}>{t.retry}</button></div>
          </>
        )}
      </div>
    </div>
  )
}
