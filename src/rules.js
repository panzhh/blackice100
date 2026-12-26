// Booking rules with no browser code, shared by the website and the payment server (payments/).
export const ZONE = 'America/New_York'

// Dates are 'YYYY-MM-DD' and times are hours, always in Eastern Time: 9.5 is 9:30 am.
export const asDate = (day) => new Date(`${day}T12:00:00Z`)
const addDays = (day, n) => new Date(asDate(day).getTime() + n * 864e5).toISOString().slice(0, 10)
const today = () => new Intl.DateTimeFormat('en-CA', { timeZone: ZONE }).format(new Date())

const amount = (price) => Number(price.replace(/[^\d.]/g, ''))
export const money = (n) => `$${n.toLocaleString('en-US', { minimumFractionDigits: Number.isInteger(n) ? 0 : 2 })}`
export const monthName = (month, zh) => new Intl.DateTimeFormat(zh ? 'zh-CN' : 'en-US', { month: 'long', year: 'numeric', timeZone: 'UTC' }).format(asDate(`${month}-01`))
export const dayName = (day, zh, weekday = 'short') => new Intl.DateTimeFormat(zh ? 'zh-CN' : 'en-US', { weekday, month: zh ? 'long' : 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' }).format(asDate(day))
export const weekdays = (zh) => Array.from({ length: 7 }, (_, i) => new Intl.DateTimeFormat(zh ? 'zh-CN' : 'en-US', { weekday: zh ? 'narrow' : 'short', timeZone: 'UTC' }).format(new Date(Date.UTC(2023, 0, 1 + i))))
export const hourName = (time, zh) => {
  const h = Math.floor(time)
  const min = String(Math.round((time - h) * 60)).padStart(2, '0')
  return zh ? `${h}:${min}` : `${h % 12 || 12}:${min} ${h < 12 ? 'am' : 'pm'}`
}
export const code = (length) => Array.from(crypto.getRandomValues(new Uint8Array(length)), (n) => 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'[n % 31]).join('')

// A tidy US phone number, or '' if it can't be one. (Canada shares the same kind of number, so those pass too.)
export function phoneNumber(typed) {
  const text = typed.normalize('NFKC').trim()
  if (!/^\+?[\d\s().-]+$/.test(text)) return ''
  const digits = text.replace(/\D/g, '')
  if (text.startsWith('+') && digits[0] !== '1') return ''
  // Area code and exchange start with 2 to 9, and never end in 11 (like 911).
  const [, area, exchange, line] = /^1?([2-9]\d\d)([2-9]\d\d)(\d{4})$/.exec(digits) ?? []
  if (!area || area.endsWith('11') || exchange.endsWith('11') || /^(\d)\1+$/.test(area + exchange + line)) return ''
  return `(${area}) ${exchange}-${line}`
}

// A tidy email address, or '' if it can't be real.
export function emailAddress(typed) {
  const text = typed.normalize('NFKC').trim()
  const [, name, domain] = /^([\w.%+'-]{1,64})@((?:[a-z\d](?:[a-z\d-]*[a-z\d])?\.)+[a-z]{2,24})$/i.exec(text) ?? []
  if (!name || /^\.|\.$|\.\./.test(name) || /\.con$/i.test(domain)) return ''
  return `${name}@${domain.toLowerCase()}`
}
// The address someone probably meant, for well-known typing mistakes, or ''.
const TYPOS = {
  'gmail.com': /^(gmial|gmai|gamil|gmal|gnail|gmaill|gmil|gmali|gemail|gmail)\.(com|con|co|cm|om|comm)$/,
  'yahoo.com': /^(yaho|yahooo|yhoo|yahho|yahoo)\.(com|con|cm|om|comm)$/,
  'hotmail.com': /^(hotmial|hotmai|hotmal|hotnail|hotmil|hotmail)\.(com|con|cm|om|comm)$/,
  'outlook.com': /^(outlok|outloo|outlock|outllok|outlook)\.(com|con|cm|om|comm)$/,
  'icloud.com': /^(iclod|icoud|iclould|icloud)\.(com|con|cm|om|comm)$/,
}
export function suggestEmail(typed) {
  const [, name, domain] = /^([^\s@]+)@([^\s@]+)$/.exec(typed.trim().toLowerCase()) ?? []
  if (!name) return ''
  const meant = Object.keys(TYPOS).find((k) => TYPOS[k].test(domain)) ?? domain.replace(/\.con$/, '.com')
  return meant !== domain && emailAddress(`${name}@${meant}`)
}

export function bookingRules(site) {
  const rules = site.booking
  const firstDay = () => addDays(today(), rules.noticeDays)
  const lastDay = () => addDays(today(), rules.daysAhead)
  const openHours = rules.closes - rules.opens

  // Everything the pages need to know about a booking, or undefined if that service is no longer sold.
  function describe(item, zh) {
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
  const total = (cart) => cart.reduce((sum, item) => sum + (describe(item)?.price ?? 0), 0)

  // What the customer pays now. While `testPercent` is set, only that share of the price.
  const due = (price) => (rules.testPercent ? (price * rules.testPercent) / 100 : price)

  // The same with a coupon ({ percent } or { amount }) taken off first, to the cent.
  // A test code ({ price }) replaces the price.
  const toPay = (price, coupon) => coupon?.price ?? Math.round(due(coupon?.percent ? price * (1 - coupon.percent / 100) : price - (coupon?.amount ?? 0)) * 100) / 100

  const isOpen = (day) => day >= firstDay() && day <= lastDay()
    && rules.openDays.includes(asDate(day).getUTCDay()) && !rules.closedDates.includes(day)
  const clashes = (day, start, hours, others) => [...(rules.booked ?? []), ...others].some((o) => {
    const length = o.hours ?? describe(o)?.hours
    return length && o.date === day && start < o.start + length + rules.gapHours && o.start < start + hours + rules.gapHours
  })

  // Start times that day, every half hour, with `free: false` where another booking in the cart is too close.
  function startTimes(day, hours, others) {
    if (!isOpen(day)) return []
    return Array.from({ length: Math.max(0, (openHours - hours) * 2 + 1) }, (_, i) => rules.opens + i / 2)
      .map((start) => ({ start, free: !clashes(day, start, hours, others) }))
  }
  const hasFreeTime = (day, hours, others) => startTimes(day, hours, others).some((s) => s.free)

  // A saved cart can go out of date, so it is checked again whenever it is shown.
  function isBookable(item, cart) {
    const d = describe(item)
    return Boolean(d) && startTimes(item.date, d.hours, cart.filter((o) => o.id !== item.id))
      .some((s) => s.free && s.start === item.start)
  }
  const when = (item, zh) => `${dayName(item.date, zh)}${zh ? ' ' : ', '}${hourName(item.start, zh)}–${hourName(item.start + describe(item).hours, zh)}`

  return { firstDay, lastDay, describe, total, toPay, startTimes, hasFreeTime, isBookable, when }
}
