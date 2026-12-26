import { useEffect } from 'react'
import { useSearchParams } from 'react-router-dom'
import site from './site.json'

// The local preview (npm run dev) must never take real money.
if (import.meta.env.DEV) site.booking.payUrl = site.booking.testPayUrl

export default site

// The ways to pay that are set up, in the order checkout offers them.
export const payWays = [...['zelle', 'venmo', 'paypal'].filter((way) => site.booking[way]), ...(site.booking.payUrl ? ['card'] : [])]
export const wayName = (way, zh) => ({ zelle: 'Zelle', venmo: 'Venmo', paypal: 'PayPal' }[way] ?? (zh ? '银行卡' : 'card'))
export const wayList = (zh) => new Intl.ListFormat(zh ? 'zh-CN' : 'en-US', { type: 'disjunction' }).format(payWays.map((way) => wayName(way, zh)))
export const byId = (id) => site.photos.find((p) => p.id === id)

export function useTitle(title) {
  useEffect(() => {
    const name = `${site.name} Photography`
    document.title = title ? `${title} | ${name}` : name
  }, [title])
}

// The language is in the URL, so a Chinese page can be shared: /services/?lang=zh
export function useLang() {
  const [params, setParams] = useSearchParams()
  const zh = params.get('lang') === 'zh'
  const switchLang = () => setParams((old) => {
    const next = new URLSearchParams(old)
    if (zh) next.delete('lang')
    else next.set('lang', 'zh')
    return next
  }, { replace: true, preventScrollReset: true })
  return [zh, switchLang]
}
