import { useEffect, useState } from 'react'
import { Link, Navigate, useSearchParams } from 'react-router-dom'
import site, { useLang, useTitle } from '../site.js'
import { money, saveCalendar, setCart, useCart } from '../booking.js'
import Lines from '../components/Lines.jsx'

const words = {
  en: {
    switch: '中文', wait: 'Checking your payment…', thanks: 'Thank you for your payment!', number: 'Order number', total: 'Paid',
    testSoon: (email) => `Your payment went through. Someone from our team will write to ${email} shortly to help you.`, by: 'Paid with', less: 'Coupon', testCode: 'Internal testing only. Your card was charged, but this time isn’t booked.', testDone: 'Test payment complete', card: 'Card',
    testing: `We’re testing online payment, so this isn’t a confirmed booking. To book a real session, write to ${site.email}.`,
    reply: (email) => `Your payment went through and your time is booked. Someone from our team will write to ${email} shortly to help you. You can cancel for a full refund up to 7 days before your session. If we can’t make your time, we’ll also refund you in full.`,
    calendar: 'Add to calendar', home: 'Back to home',
    unpaid: 'Your payment isn’t finished', unpaidText: 'You haven’t been charged. Your cart is still here.', back: 'Back to checkout',
    unsure: 'We couldn’t load your confirmation', unsureText: `If you finished paying, your booking is safe and you don’t need to pay again. Please try again, or write to ${site.email}.`, retry: 'Try again',
  },
  zh: {
    switch: 'English', wait: '正在确认您的付款…', thanks: '感谢您的付款！', number: '订单号', total: '已付款',
    testSoon: (email) => `付款已成功。工作人员很快会发邮件到 ${email} 为您服务。`, by: '付款方式', less: '优惠', testCode: '仅供内部测试。已从您的银行卡扣款，但不会预约此时间。', testDone: '测试付款已完成', card: '银行卡',
    testing: `在线付款正在测试中，本次付款不构成正式预约。如需正式预约，请发邮件至 ${site.email}。`,
    reply: (email) => `付款已成功，您的时间已预约。工作人员很快会发邮件到 ${email} 为您服务。拍摄前7天及更早取消，可全额退款。如果我们无法安排您选的时间，也将全额退款。`,
    calendar: '添加到日历', home: '返回首页',
    unpaid: '付款尚未完成', unpaidText: '您还没有被扣款，购物车内容仍然保留。', back: '返回结算',
    unsure: '无法显示您的预约信息', unsureText: `如果您已完成付款，预约已经保存，无需再次付款。请重试，或发邮件至 ${site.email}。`, retry: '重试',
  },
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

  // Only take out what was paid for: something new may have been added since.
  useEffect(() => {
    const paid = order?.paid ? order.items.map((o) => o.id) : []
    if (cart.some((o) => paid.includes(o.id))) setCart(cart.filter((o) => !paid.includes(o.id)))
  }, [order, cart])

  if (!session || !site.booking.payUrl) return <Navigate replace to={`/cart${q}`} />
  return (
    <div className="page translated" lang={zh ? 'zh-CN' : 'en'}>
      <h1 role="status"><mark>{order?.test ? t.testDone : t[state]}</mark></h1>
      <button className="lang" lang={zh ? 'en' : 'zh-CN'} onClick={switchLang}>{t.switch}</button>
      <div className="done narrow">
        {state === 'thanks' && (
          <>
            {order.test ? <p className="testing">{t.testCode}</p> : <p>{site.booking.testPercent ? t.testSoon(order.email) : t.reply(order.email)}</p>}
            {site.booking.testPercent > 0 && <p className="testing">{t.testing}</p>}
            <p>{t.number}: <strong>{order.number}</strong></p>
            <Lines items={order.items} zh={zh} heading="h2" />
            {order.saved > 0 && <p>{t.less}: <strong>−{money(order.saved)}</strong></p>}
            <p className="total">{t.total} <strong>{money(order.total)}</strong></p>
            <p>{t.by}: <strong>{t.card}</strong></p>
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
