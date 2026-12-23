import { Link } from 'react-router-dom'
import Photo from './Photo.jsx'

// Rows of equal height that keep every photograph's own proportions, uncropped.
export default function Grid({ photos, linkTo }) {
  return (
    <ul className="grid">
      {photos.map((p) => (
        <li key={p.id} style={{ '--ratio': p.width / p.height }}>
          <Link id={`photo-${p.id}`} to={linkTo(p)} preventScrollReset>
            <Photo photo={p} sizes="(max-width: 640px) 100vw, 50vw" />
            <span aria-hidden="true">{p.title}</span>
          </Link>
        </li>
      ))}
    </ul>
  )
}
