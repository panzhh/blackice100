import { useRef } from 'react'
import { Link } from 'react-router-dom'
import site, { byId } from '../site.js'
import Photo from './Photo.jsx'

export default function Strip() {
  const list = useRef(null)
  const move = (dir) => {
    const smooth = !matchMedia('(prefers-reduced-motion: reduce)').matches
    list.current.scrollBy({ left: dir * list.current.clientWidth * 0.6, behavior: smooth ? 'smooth' : 'auto' })
  }
  return (
    <section className="strip" aria-label="Recent photographs">
      <ul ref={list} tabIndex={0}>
        {site.strip.map(byId).map((p, i) => (
          <li key={p.id}>
            <Link to={`/gallery?photo=${p.id}`}><Photo photo={p} sizes="(max-width: 700px) 400px, 52vw" eager={i < 5} /></Link>
          </li>
        ))}
      </ul>
      <p>
        <button onClick={() => move(-1)} aria-label="Scroll photos back">←</button>
        <button onClick={() => move(1)} aria-label="Scroll photos forward">→</button>
      </p>
    </section>
  )
}
