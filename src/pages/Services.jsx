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
        <p>Prices are in US dollars. If you’d like longer, extra time is charged by the hour.</p>
      </div>
      {site.services.map((s) => (
        <section key={s.id} id={s.id} className="service">
          <Photo photo={byId(s.cover)} sizes="(max-width: 800px) 90vw, 45vw" />
          <div>
            <h2>{s.name}</h2>
            <p>{s.text}</p>
            <dl className="prices">
              {s.prices.map((p) => (
                <div key={p.price}>
                  <dt>{p.name ?? 'Session'}</dt>
                  <dd><strong>{p.price}</strong> {p.covers}{p.extra && <small>Extra time {p.extra} an hour</small>}</dd>
                </div>
              ))}
            </dl>
            <ul>{s.includes.map((x) => <li key={x}>{x}</li>)}</ul>
            <p className="actions">
              <Link className="button" to={`/contact?kind=${s.id}`} aria-label={`Ask about ${s.name}`}>Ask about this</Link>
              <Link className="arrow" to={`/gallery?series=${s.series}`} aria-label={`See ${s.name} photos`}>See photos</Link>
            </p>
          </div>
        </section>
      ))}
    </>
  )
}
