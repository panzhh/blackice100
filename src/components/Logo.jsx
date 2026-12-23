import site from '../site.js'

// "Blackice" in type, with the trailing number on a yellow pebble.
export default function Logo() {
  const [, word, number] = site.name.match(/^(.*?)(\d*)$/)
  return (
    <span className="logo">
      <span>{word}{number && <b>{number}</b>}</span>
      <small>Photography</small>
    </span>
  )
}
