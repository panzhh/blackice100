import { useEffect } from 'react'
import { useSearchParams } from 'react-router-dom'
import site from './site.json'

export default site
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
  return [zh, () => setParams(zh ? {} : { lang: 'zh' }, { replace: true, preventScrollReset: true })]
}
