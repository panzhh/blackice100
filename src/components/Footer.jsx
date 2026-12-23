import { Link } from 'react-router-dom'
import site from '../site.js'
import { LINKS } from './Header.jsx'
import Logo from './Logo.jsx'
import Shape from './Shape.jsx'

export default function Footer() {
  return (
    <footer className="footer">
      <Shape type="flower" className="f1" />
      <Logo />
      <nav aria-label="Footer">
        {LINKS.map(([to, label]) => <Link key={to} to={to}>{label}</Link>)}
        {site.social.map((s) => <a key={s.url} href={s.url} rel="me">{s.name}</a>)}
      </nav>
      <p><a href={`mailto:${site.email}`}>{site.email}</a></p>
      <p>© {new Date().getFullYear()} {site.name}</p>
    </footer>
  )
}
