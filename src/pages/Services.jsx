import { Link } from 'react-router-dom'
import site, { byId, useTitle } from '../site.js'
import Photo from '../components/Photo.jsx'
import Shape from '../components/Shape.jsx'

export default function Services() {
  useTitle('Services')
  return (
    <>
      <div className="page top">
        <Shape type="loops" className="blush t1" />
        <h1><mark>Services</mark></h1>
        <p>Every session gets a fixed price before you book, so there are no surprises.</p>
      </div>
      {site.series.map((s) => (
        <section key={s.id} id={s.id} className="service">
          <Photo photo={byId(s.cover)} sizes="(max-width: 800px) 90vw, 45vw" />
          <div>
            <h2>{s.name}</h2>
            <p>{s.text}</p>
            <ul>{s.includes.map((x) => <li key={x}>{x}</li>)}</ul>
            <p className="actions">
              <Link className="button" to={`/contact?kind=${s.id}`} aria-label={`Ask about ${s.name}`}>Ask about this</Link>
              <Link className="arrow" to={`/gallery?series=${s.id}`} aria-label={`See ${s.name} photos`}>See photos</Link>
            </p>
          </div>
        </section>
      ))}
    </>
  )
}
