import { useSyncExternalStore } from 'react'
import site from './site.js'

const rules = site.booking
const ZONE = 'America/New_York'

// Dates are 'YYYY-MM-DD' and times are whole hours, always in Eastern Time.
const asDate = (day) => new Date(`${day}T12:00:00Z`)
const addDays = (day, n) => new Date(asDate(day).getTime() + n * 864e5).toISOString().slice(0, 10)
const today = () => new Intl.DateTimeFormat('en-CA', { timeZone: ZONE }).format(new Date())
export const firstDay = () => addDays(today(), rules.noticeDays)
export const lastDay = () => addDays(today(), rules.daysAhead)

const amount = (price) => Number(price.replace(/[^\d.]/g, ''))
export const money = (n) => `$${n.toLocaleString('en-US')}`
const openHours = rules.closes - rules.opens

// Everything the pages need to know about a booking, or undefined if that service is no longer sold.
export function describe(item, zh) {
  const service = site.services.find((s) => s.id === item.service)
  const at = service?.prices.findIndex((p) => p.id === item.option) ?? -1
  if (at < 0) return undefined
  const option = service.prices[at]
  const rate = option.extra ? amount(option.extra) : 0
  const extra = rate ? item.extra ?? 0 : 0
  const said = zh ? service.zh : service
  return {
    name: [said.name, said.prices[at].name].filter(Boolean).join(zh ? '：' : ', '),
    covers: said.prices[at].covers,
    base: amount(option.price),
    rate,
    extra,
    maxExtra: rate ? Math.max(0, Math.min(4, openHours - option.hours)) : 0,
    hours: option.hours + extra,
    price: amount(option.price) + extra * rate,
  }
}
export const total = (cart) => cart.reduce((sum, item) => sum + (describe(item)?.price ?? 0), 0)

const isOpen = (day) => day >= firstDay() && day <= lastDay()
  && rules.openDays.includes(asDate(day).getUTCDay()) && !rules.closedDates.includes(day)
const clashes = (day, start, hours, others) => others.some((o) => {
  const length = describe(o)?.hours
  return length && o.date === day && start < o.start + length + rules.gapHours && o.start < start + hours + rules.gapHours
})

// Start times that day, with `free: false` where another booking in the cart is too close.
export function startTimes(day, hours, others) {
  if (!isOpen(day)) return []
  return Array.from({ length: Math.max(0, openHours - hours + 1) }, (_, i) => rules.opens + i)
    .map((start) => ({ start, free: !clashes(day, start, hours, others) }))
}
export const hasFreeTime = (day, hours, others) => startTimes(day, hours, others).some((s) => s.free)

// A saved cart can go out of date, so it is checked again whenever it is shown.
export function isBookable(item, cart) {
  const d = describe(item)
  return Boolean(d) && startTimes(item.date, d.hours, cart.filter((o) => o.id !== item.id))
    .some((s) => s.free && s.start === item.start)
}

export const monthName = (month, zh) => new Intl.DateTimeFormat(zh ? 'zh-CN' : 'en-US', { month: 'long', year: 'numeric', timeZone: 'UTC' }).format(asDate(`${month}-01`))
export const dayName = (day, zh, weekday = 'short') => new Intl.DateTimeFormat(zh ? 'zh-CN' : 'en-US', { weekday, month: zh ? 'long' : 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' }).format(asDate(day))
export const weekdays = (zh) => Array.from({ length: 7 }, (_, i) => new Intl.DateTimeFormat(zh ? 'zh-CN' : 'en-US', { weekday: zh ? 'narrow' : 'short', timeZone: 'UTC' }).format(new Date(Date.UTC(2023, 0, 1 + i))))
export const hourName = (h, zh) => (zh ? `${h}:00` : `${h % 12 || 12}:00 ${h < 12 ? 'am' : 'pm'}`)
export const when = (item, zh) => `${dayName(item.date, zh)}${zh ? ' ' : ', '}${hourName(item.start, zh)}–${hourName(item.start + describe(item).hours, zh)}`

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
export const code = (length) => Array.from(crypto.getRandomValues(new Uint8Array(length)), (n) => 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'[n % 31]).join('')

// Calendar file. Times are written in UTC so every calendar app shows the right moment.
function utc(day, hour) {
  const guess = new Date(`${day}T${String(hour).padStart(2, '0')}:00:00Z`)
  const local = new Date(`${guess.toLocaleString('sv-SE', { timeZone: ZONE }).replace(' ', 'T')}Z`)
  return new Date(2 * guess - local).toISOString().replace(/[-:]|\.\d+/g, '')
}
export function calendarFile(items, { order, title, address, zh }) {
  const esc = (s) => s.replace(/[\\;,]/g, '\\$&').replace(/\r?\n/g, '\\n')
  const stamp = new Date().toISOString().replace(/[-:]|\.\d+/g, '')
  return ['BEGIN:VCALENDAR', 'VERSION:2.0', `PRODID:-//${site.name}//Booking//EN`,
    ...items.flatMap((item) => ['BEGIN:VEVENT', `UID:${order}-${item.id}@blackice100.com`, `DTSTAMP:${stamp}`,
      `DTSTART:${utc(item.date, item.start)}`, `DTEND:${utc(item.date, item.start + describe(item).hours)}`,
      `SUMMARY:${esc(`${title}: ${describe(item, zh).name}`)}`, `LOCATION:${esc(address)}`, 'STATUS:TENTATIVE', 'END:VEVENT']),
    'END:VCALENDAR', ''].join('\r\n')
}
