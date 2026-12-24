import { Link } from 'react-router-dom'
import site, { byId, useTitle } from '../site.js'
import Photo from '../components/Photo.jsx'
import Photographer from '../components/Photographer.jsx'
import Shape from '../components/Shape.jsx'

export default function About() {
  useTitle('About')
  return (
    <>
      <section className="about">
        <Photo photo={site.portrait} sizes="(max-width: 800px) 90vw, 40vw" eager />
        <div>
          <h1 className="script">Hello, and welcome!</h1>
          {site.about.map((p) => <p key={p}>{p}</p>)}
          <Link className="button clay" to="/contact">Get in touch</Link>
        </div>
        <Shape type="sparks" className="honey a1" />
      </section>
      <div className="trio">
        {['sunny-smile', 'best-seat', 'boxer-grin'].map((id) => <Photo key={id} photo={byId(id)} sizes="(max-width: 700px) 50vw, 45vw" />)}
      </div>
      <section className="values">
        <Shape type="flower" className="clay v1" />
        <h2 className="script">What to expect</h2>
        <ul>{site.values.map((v) => <li key={v.name}><h3>{v.name}</h3><p>{v.text}</p></li>)}</ul>
      </section>
      <Photographer />
    </>
  )
}
