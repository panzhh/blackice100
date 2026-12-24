import { Link } from 'react-router-dom'
import site, { byId, useTitle } from '../site.js'
import Photo from '../components/Photo.jsx'
import Shape from '../components/Shape.jsx'
import Strip from '../components/Strip.jsx'

export default function Home() {
  useTitle()
  return (
    <>
      <Strip />

      <section className="intro">
        <Shape type="pebble" className="mint i1" />
        <Shape type="blob" className="olive i2" />
        <Shape type="loops" className="blush i3" />
        <Shape type="flower" className="honey i4" />
        <h1>Joyful photos for big days and small humans</h1>
        <p className="caps">Weddings, babies, birthdays, graduations, pets and families</p>
      </section>

      <section className="feature">
        <p className="caps">A hundred days old?</p>
        <h2 className="script"><mark>Let’s celebrate!</mark></h2>
        <p>Tiny outfits, proud grandparents and the first real smiles.</p>
        <Link className="button clay" to="/services#hundred-days">About 100-day sessions</Link>
      </section>

      <section className="hello">
        <div className="framed"><Photo photo={byId('dad-hug')} sizes="(max-width: 800px) 90vw, 45vw" /></div>
        <div>
          <h2>Nobody has to sit still.</h2>
          <p>Family photos have a reputation: stiff collars, forced smiles, somebody crying. Mine are closer to an afternoon out with a camera along for the ride.</p>
          <p className="caps big">Expect <mark>real laughs, messy hair</mark> and at least one very good dog.</p>
          <Link className="button honey" to="/contact">Let’s talk</Link>
        </div>
      </section>

      <section className="season">
        <div className="pair">
          <Photo photo={byId('running-late')} sizes="(max-width: 800px) 90vw, 50vw" />
          <Photo photo={byId('under-the-blossom')} sizes="(max-width: 800px) 60vw, 35vw" />
          <Shape type="waves" className="s1" />
        </div>
        <div>
          <h2>It goes by quickly.</h2>
          <p>One week they fit in the crook of your arm, and the next they’re wearing a cap and gown. You can’t slow it down, but you can keep some of it on the wall.</p>
          <Link className="arrow" to="/gallery">See the gallery</Link>
        </div>
      </section>

      <section className="offer">
        <Shape type="blob" className="clay o1" />
        <Shape type="pebble" className="mint o2" />
        <h2><mark>What are we celebrating?</mark></h2>
        <ul>
          {site.series.map((s) => (
            <li key={s.id}>
              <Link to={`/services#${s.service}`}>
                <Photo photo={byId(s.cover)} alt="" sizes="(max-width: 700px) 50vw, 25vw" />
                <span>{s.name}</span>
              </Link>
            </li>
          ))}
          <li>
            <Link className="other" to="/contact"><strong>Something else?</strong><span>Ask me</span></Link>
          </li>
        </ul>
      </section>

      <section className="steps">
        <h2 className="script">How it works</h2>
        <ol>{site.process.map((p) => <li key={p.name}><h3>{p.name}</h3><p>{p.text}</p></li>)}</ol>
        <Link className="button honey" to="/contact">Plan a session</Link>
      </section>
    </>
  )
}
