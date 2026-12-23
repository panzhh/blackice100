import { useEffect } from 'react'
import site from './site.json'

export default site
export const byId = (id) => site.photos.find((p) => p.id === id)

export function useTitle(title) {
  useEffect(() => {
    const name = `${site.name} Photography`
    document.title = title ? `${title} | ${name}` : name
  }, [title])
}
