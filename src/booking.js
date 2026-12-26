import { useSyncExternalStore } from 'react'
import site from './site.js'
import { ZONE, asDate, bookingRules, code } from './rules.js'

export { code, dayName, emailAddress, hourName, money, monthName, phoneNumber, suggestEmail, weekdays } from './rules.js'
export const { firstDay, lastDay, describe, total, toPay, startTimes, hasFreeTime, isBookable, when } = bookingRules(site)

// Weeks start on Sunday. Blank cells come first so that day 1 falls under its weekday.
export function monthDays(month) {
  const [y, m] = month.split('-').map(Number)
  const count = new Date(Date.UTC(y, m, 0)).getUTCDate()
  return [
    ...Array(asDate(`${month}-01`).getUTCDay()).fill(null),
    ...Array.from({ length: count }, (_, i) => `${month}-${String(i + 1).padStart(2, '0')}`),
  ]
}
export function shiftMonth(month, n) {
  const [y, m] = month.split('-').map(Number)
  return new Date(Date.UTC(y, m - 1 + n, 15)).toISOString().slice(0, 7)
}

// The cart lives in this browser, so it survives closing the page and is shared between tabs.
const KEY = 'blackice100-cart'
const listeners = new Set()
let cart = read()
function read() {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY))
    return Array.isArray(saved) ? saved.filter((item) => describe(item)) : []
  } catch {
    return []
  }
}
const tell = () => listeners.forEach((f) => f())
export function setCart(next) {
  cart = next
  try { localStorage.setItem(KEY, JSON.stringify(next)) } catch { /* Private mode: keep it in memory only. */ }
  tell()
}
window.addEventListener('storage', (e) => {
  if (e.key === KEY || e.key === null) { cart = read(); tell() }
})
const subscribe = (f) => { listeners.add(f); return () => listeners.delete(f) }
export const useCart = () => useSyncExternalStore(subscribe, () => cart)

export function saveItem(item) {
  if (item.id) setCart(cart.map((o) => (o.id === item.id ? item : o)))
  else setCart([...cart, { ...item, id: code(8) }])
}

// Calendar file. Times are written in UTC so every calendar app shows the right moment.
function utc(day, hour) {
  const guess = new Date(Date.parse(`${day}T00:00:00Z`) + hour * 36e5)
  const local = new Date(`${guess.toLocaleString('sv-SE', { timeZone: ZONE }).replace(' ', 'T')}Z`)
  return new Date(2 * guess - local).toISOString().replace(/[-:]|\.\d+/g, '')
}
export function calendarFile(items, { order, title, address, paid, zh }) {
  const esc = (s) => s.replace(/[\\;,]/g, '\\$&').replace(/\r?\n/g, '\\n')
  const stamp = new Date().toISOString().replace(/[-:]|\.\d+/g, '')
  return ['BEGIN:VCALENDAR', 'VERSION:2.0', `PRODID:-//${site.name}//Booking//EN`,
    ...items.flatMap((item) => ['BEGIN:VEVENT', `UID:${order}-${item.id}@blackice100.com`, `DTSTAMP:${stamp}`,
      `DTSTART:${utc(item.date, item.start)}`, `DTEND:${utc(item.date, item.start + describe(item).hours)}`,
      `SUMMARY:${esc(`${title}: ${describe(item, zh).name}`)}`, ...(address ? [`LOCATION:${esc(address)}`] : []), `STATUS:${paid ? 'CONFIRMED' : 'TENTATIVE'}`, 'END:VEVENT']),
    'END:VCALENDAR', ''].join('\r\n')
}
export function saveCalendar(items, options) {
  const url = URL.createObjectURL(new Blob([calendarFile(items, options)], { type: 'text/calendar' }))
  Object.assign(document.createElement('a'), { href: url, download: `blackice100-${options.order}.ics` }).click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
