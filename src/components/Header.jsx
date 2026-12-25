import { useEffect, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { useCart } from '../booking.js'
import { useLang } from '../site.js'
import Logo from './Logo.jsx'

export const LINKS = [
  ['/', 'Home'],
  ['/gallery', 'Gallery'],
  ['/services', 'Services'],
  ['/contact', 'Contact'],
]

export default function Header() {
  const { pathname } = useLocation()
  const [zh] = useLang()
  const count = useCart().length
  const [open, setOpen] = useState(false)
  useEffect(() => setOpen(false), [pathname])
  const close = () => setOpen(false)

  return (
    <header className={open ? 'header open' : 'header'} onKeyDown={(e) => e.key === 'Escape' && close()}>
      <Link className="home" to="/" onClick={close}><Logo /></Link>
      <Link className="cart-link" to={zh ? '/cart?lang=zh' : '/cart'} onClick={close} lang={zh ? 'zh-CN' : undefined}>
        {zh ? '购物车' : 'Cart'} {count > 0 && <b>{count}</b>}
      </Link>
      <button className="menu" aria-expanded={open} aria-controls="nav" onClick={() => setOpen(!open)}>
        {open ? 'Close' : 'Menu'}
      </button>
      <nav id="nav" aria-label="Main">
        {LINKS.map(([to, label]) => <NavLink key={to} to={to} end onClick={close}>{label}</NavLink>)}
      </nav>
    </header>
  )
}
