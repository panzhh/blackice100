import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import site, { useLang } from '../site.js'
import {
  dayName, describe, firstDay, hasFreeTime, hourName, lastDay, money, monthDays, monthName,
  saveItem, shiftMonth, startTimes, useCart, weekdays, when,
} from '../booking.js'

const { noticeDays } = site.booking
const words = {
  en: {
    close: 'Close', extra: 'Extra time', hours: (n) => `${n} ${n === 1 ? 'hour' : 'hours'}`, rate: (p) => `${p} an hour`,
    less: 'One hour less', more: 'One hour more', day: 'Choose a day', before: 'Previous month', after: 'Next month',
    notice: `Please book at least ${noticeDays} days ahead.`, time: 'Start time', zone: 'Eastern Time.', crossed: ' Crossed-out times are too close to another session in your cart.',
    none: 'No start times fit on this day. Try another day or less extra time.', pickDay: 'Pick a day to see the times.', pickTime: 'Now pick a start time.',
    add: 'Add to cart', save: 'Save changes', added: 'Added to your cart', view: 'View cart', another: 'Add another service',
  },
  zh: {
    close: '关闭', extra: '加时', hours: (n) => `${n}小时`, rate: (p) => `${p}/小时`,
    less: '减少1小时', more: '增加1小时', day: '选择日期', before: '上个月', after: '下个月',
    notice: `请至少提前${noticeDays}天预约。`, time: '开始时间', zone: '均为美国东部时间。', crossed: '划掉的时间与购物车中的其他拍摄太近。',
    none: '这一天没有合适的时间，请换一天或减少加时。', pickDay: '选择日期后会显示时间。', pickTime: '请选择开始时间。',
    add: '加入购物车', save: '保存修改', added: '已加入购物车', view: '查看购物车', another: '继续添加服务',
  },
}

// Choose the day, time and length of one booking. An item with an id is being edited.
export default function BookingDialog({ item, onClose }) {
  const [zh] = useLang()
  const t = words[zh ? 'zh' : 'en']
  const dialog = useRef(null)
  const heading = useRef(null)
  const cart = useCart()
  const others = cart.filter((o) => o.id !== item.id)
  const [extra, setExtra] = useState(item.extra ?? 0)
  const [date, setDate] = useState(item.date >= firstDay() ? item.date : '')
  const [picked, setPicked] = useState(item.start)
  const [month, setMonth] = useState((date || firstDay()).slice(0, 7))
  const [added, setAdded] = useState(false)

  useEffect(() => {
    const el = dialog.current
    const opener = document.activeElement
    el.showModal()
    document.documentElement.classList.add('locked')
    return () => {
      document.documentElement.classList.remove('locked')
      el.close()
      opener?.focus()
    }
  }, [])
  useEffect(() => { if (added) heading.current.focus() }, [added])

  const draft = { ...item, date, extra }
  const d = describe(draft, zh)
  const times = date ? startTimes(date, d.hours, others) : []
  // Adding time can make the chosen start too late, so it only counts while it is still offered.
  const start = times.find((s) => s.free && s.start === picked)?.start
  const ready = start !== undefined

  const save = () => {
    saveItem({ ...draft, start })
    if (item.id) onClose()
    else setAdded(true)
  }

  return (
    <dialog
      ref={dialog}
      className="panel"
      aria-labelledby="panel-title"
      onCancel={(e) => { e.preventDefault(); onClose() }}
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div>
        <button className="close" aria-label={t.close} onClick={onClose}>×</button>
        {added ? (
          <>
            <h2 id="panel-title" ref={heading} tabIndex={-1}>{t.added}</h2>
            <p>{d.name}<br />{when({ ...draft, start: picked }, zh)}</p>
            <footer>
              <button className="text" onClick={onClose}>{t.another}</button>
              <Link className="button clay" to={zh ? '/cart?lang=zh' : '/cart'}>{t.view}</Link>
            </footer>
          </>
        ) : (
          <>
            <div>
              <h2 id="panel-title">{d.name}</h2>
              <p>{money(d.base)} · {d.covers}</p>
            </div>
            {d.maxExtra > 0 && (
              <div className="step" role="group" aria-label={t.extra}>
                <h3>{t.extra}</h3>
                <button aria-label={t.less} disabled={extra === 0} onClick={() => setExtra(extra - 1)}>−</button>
                <output>{t.hours(extra)}</output>
                <button aria-label={t.more} disabled={extra >= d.maxExtra} onClick={() => setExtra(extra + 1)}>+</button>
                <small>{t.rate(money(d.rate))}</small>
              </div>
            )}
            <div>
              <h3>{t.day}</h3>
              <div className="month">
                <button aria-label={t.before} disabled={month <= firstDay().slice(0, 7)} onClick={() => setMonth(shiftMonth(month, -1))}>‹</button>
                <strong aria-live="polite">{monthName(month, zh)}</strong>
                <button aria-label={t.after} disabled={month >= lastDay().slice(0, 7)} onClick={() => setMonth(shiftMonth(month, 1))}>›</button>
              </div>
              <div className="days">
                {weekdays(zh).map((w) => <span key={w} aria-hidden="true">{w}</span>)}
                {monthDays(month).map((day, i) => (day ? (
                  <button key={day} aria-label={dayName(day, zh, 'long')} aria-pressed={day === date} disabled={!hasFreeTime(day, d.hours, others)} onClick={() => setDate(day)}>
                    {Number(day.slice(8))}
                  </button>
                ) : <i key={i} />))}
              </div>
              <p className="hint">{t.notice}</p>
            </div>
            <div>
              <h3>{t.time}</h3>
              {times.some((s) => s.free) ? (
                <>
                  <div className="times">
                    {times.map((s) => (
                      <button key={s.start} aria-pressed={s.start === start} disabled={!s.free} onClick={() => setPicked(s.start)}>{hourName(s.start, zh)}</button>
                    ))}
                  </div>
                  <p className="hint">{t.zone}{times.some((s) => !s.free) && t.crossed}</p>
                </>
              ) : <p className="hint">{date ? t.none : t.pickDay}</p>}
            </div>
            <footer>
              <p aria-live="polite">
                <strong>{money(d.price)}</strong>
                {ready ? when({ ...draft, start }, zh) : date ? t.pickTime : t.pickDay}
              </p>
              <button className="button clay" disabled={!ready} onClick={save}>{item.id ? t.save : t.add}</button>
            </footer>
          </>
        )}
      </div>
    </dialog>
  )
}
