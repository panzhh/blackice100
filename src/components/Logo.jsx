import site from '../site.js'

// The 正黑 studio seal, then "Blackice" in type with the trailing number on a yellow pebble.
export default function Logo() {
  const [, word, number] = site.name.match(/^(.*?)(\d*)$/)
  return (
    <span className="logo">
      <img src="/works/black100-logo.webp" alt="正黑" width="444" height="880" />
      <span className="name">
        <span>{word}{number && <b>{number}</b>}</span>
        <small>Photography</small>
      </span>
    </span>
  )
}
