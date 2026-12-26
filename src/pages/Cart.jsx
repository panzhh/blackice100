import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import site, { payWays, useLang, useTitle, wayList } from '../site.js'
import { describe, isBookable, money, setCart, total, useCart } from '../booking.js'
import BookingDialog from '../components/BookingDialog.jsx'
import Lines from '../components/Lines.jsx'

const words = {
  en: {
    switch: '中文', title: 'Your cart', empty: 'Your cart is empty.', browse: 'See services and prices',
    edit: 'Edit', remove: 'Remove', removed: (name) => `Removed: ${name}`, undo: 'Undo',
    old: 'This time is no longer available. Please edit it to choose another.', total: 'Total',
    note: payWays.length ? `You pay at checkout by ${wayList()}. You can cancel for a full refund up to 7 days before your session. If we can’t make your time, we’ll also refund you in full.` : 'You pay nothing now. We confirm every time by email first.', another: 'Add another service', checkout: 'Checkout',
    fix: 'Please fix the session marked above before checking out.',
  },
  zh: {
    switch: 'English', title: '购物车', empty: '购物车是空的。', browse: '查看服务与价格',
    edit: '修改', remove: '删除', removed: (name) => `已删除：${name}`, undo: '撤销',
    old: '这个时间已不可预约，请点击“修改”重新选择。', total: '合计',
    note: payWays.length ? `结算时可使用${wayList(true)}付款。拍摄前7天及更早取消，可全额退款。如果我们无法安排您选的时间，也将全额退款。` : '现在无需付款。我们会先通过邮件与您确认时间。', another: '继续添加服务', checkout: '去结算',
    fix: '请先修改上面标出的拍摄时间，再去结算。',
  },
}

export default function Cart() {
  const [zh, switchLang] = useLang()
  const t = words[zh ? 'zh' : 'en']
  const q = zh ? '?lang=zh' : ''
  const cart = useCart()
  const [editing, setEditing] = useState(null)
  const [removed, setRemoved] = useState(null)
  const undo = useRef(null)
  const title = useRef(null)
  useTitle(t.title)
  // The button that was pressed is gone, so move the keyboard focus to Undo.
  useEffect(() => { if (removed) undo.current.focus() }, [removed])

  const remove = (item) => {
    setRemoved({ item, at: cart.indexOf(item) })
    setCart(cart.filter((o) => o !== item))
  }
  const putBack = () => {
    setCart(cart.toSpliced(removed.at, 0, removed.item))
    setRemoved(null)
    title.current.focus()
  }
  const ready = cart.every((item) => isBookable(item, cart))

  return (
    <div className="page translated" lang={zh ? 'zh-CN' : 'en'}>
      <h1 ref={title} tabIndex={-1}><mark>{t.title}</mark></h1>
      <button className="lang" lang={zh ? 'en' : 'zh-CN'} onClick={switchLang}>{t.switch}</button>
      <div className="narrow">
        <div role="status">
          {removed && (
            <p className="undo">{t.removed(describe(removed.item, zh).name)} <button ref={undo} className="text" onClick={putBack}>{t.undo}</button></p>
          )}
        </div>
        {cart.length === 0 ? (
          <div className="empty narrow">
            <p>{t.empty}</p>
            <Link className="button clay" to={`/services${q}`}>{t.browse}</Link>
          </div>
        ) : (
          <>
            <Lines items={cart} zh={zh} heading="h2">
              {(item, d) => (
                <>
                  {!isBookable(item, cart) && <p className="error">{t.old}</p>}
                  <p className="links">
                    <button className="text" aria-label={`${t.edit} ${d.name}`} onClick={() => setEditing(item)}>{t.edit}</button>
                    <button className="text" aria-label={`${t.remove} ${d.name}`} onClick={() => remove(item)}>{t.remove}</button>
                  </p>
                </>
              )}
            </Lines>
            <p className="total">{t.total} <strong>{money(total(cart))}</strong></p>
            <p>{t.note}</p>
            {!ready && <p className="error">{t.fix}</p>}
            <div className="finish">
              <Link className="arrow" to={`/services${q}`}>{t.another}</Link>
              {ready && <Link className="button clay" to={`/checkout${q}`}>{t.checkout}</Link>}
            </div>
          </>
        )}
      </div>
      {editing && <BookingDialog item={editing} onClose={() => setEditing(null)} />}
    </div>
  )
}
