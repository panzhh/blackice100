import { useNavigate, useSearchParams } from 'react-router-dom'
import site, { useTitle } from '../site.js'
import Grid from '../components/Grid.jsx'
import Lightbox from '../components/Lightbox.jsx'

// The other photos are only used on other pages.
const photos = site.photos.filter((p) => p.gallery)
const url = (photo) => (photo ? `/gallery?photo=${photo.id}` : '/gallery')

export default function Gallery() {
  // The URL holds the open photo, so it can be shared and the back button works.
  const [params] = useSearchParams()
  const navigate = useNavigate()
  const current = photos.find((p) => p.id === params.get('photo'))
  useTitle(current?.title ?? 'Gallery')

  return (
    <div className="page gallery">
      <h1><mark>Gallery</mark></h1>
      <Grid photos={photos} linkTo={url} />
      {current && (
        <Lightbox
          photos={photos}
          current={current}
          onChange={(p) => navigate(url(p), { replace: true })}
          onClose={() => navigate(url(), { replace: true })}
        />
      )}
    </div>
  )
}
