import { Link } from 'react-router-dom'
import { useTitle } from '../site.js'

export default function NotFound() {
  useTitle('Page not found')
  return (
    <div className="page missing">
      <h1>This page has wandered off</h1>
      <p>The photos are all still here, though.</p>
      <Link className="button clay" to="/gallery">See the gallery</Link>
    </div>
  )
}
