import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import site, { useTitle } from '../site.js'
import Grid from '../components/Grid.jsx'
import Lightbox from '../components/Lightbox.jsx'

export default function Gallery() {
  const { series } = site
  // Photos without a series are only used on other pages.
  const photos = site.photos.filter((p) => p.series)
  const [params] = useSearchParams()
  const navigate = useNavigate()

  // The URL holds the open series and photo, so both can be shared and the back button works.
  const active = series.find((s) => s.id === params.get('series'))
  const shown = active ? photos.filter((p) => p.series === active.id) : photos
  const current = shown.find((p) => p.id === params.get('photo'))
  useTitle(current?.title ?? active?.name ?? 'Gallery')

  const url = (photo) => {
    const q = new URLSearchParams()
    if (active) q.set('series', active.id)
    if (photo) q.set('photo', photo.id)
    return q.size ? `/gallery?${q}` : '/gallery'
  }

  return (
    <div className="page">
      <h1><mark>{active?.name ?? 'Gallery'}</mark></h1>
      <nav className="filter" aria-label="Photo types">
        <Link to="/gallery" preventScrollReset aria-current={active ? undefined : 'page'}>All</Link>
        {series.map((s) => (
          <Link key={s.id} to={`/gallery?series=${s.id}`} aria-current={active === s ? 'page' : undefined}>{s.name}</Link>
        ))}
      </nav>
      <Grid photos={shown} linkTo={url} />
      {current && (
        <Lightbox
          photos={shown}
          current={current}
          onChange={(p) => navigate(url(p), { replace: true })}
          onClose={() => navigate(url(), { replace: true })}
        />
      )}
    </div>
  )
}
