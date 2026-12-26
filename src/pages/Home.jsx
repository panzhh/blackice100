import { Link } from 'react-router-dom'
import site, { useTitle } from '../site.js'
import Photographer from '../components/Photographer.jsx'
import Shape from '../components/Shape.jsx'

export default function Home() {
  useTitle()
  return (
    <>
      <Photographer />
      <section className="values">
        <Shape type="flower" className="clay v1" />
        <h2 className="script">What to expect from us</h2>
        <ul>{site.values.map((v) => <li key={v.name}><h3>{v.name}</h3><p>{v.text}</p></li>)}</ul>
        <Link className="button clay" to="/contact">Get in touch</Link>
      </section>
    </>
  )
}
