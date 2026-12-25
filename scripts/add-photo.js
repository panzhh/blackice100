// Resizes a photo, strips its metadata, and lists it in src/site.json.
// npm run add-photo -- ~/shoot/IMG_1.jpg --id first-dance --series portraits --title "First dance" --alt "A couple dancing"
import { readFileSync, writeFileSync } from 'node:fs'
import { parseArgs } from 'node:util'
import sharp from 'sharp'

const SITE = new URL('../src/site.json', import.meta.url)
const fail = (message) => { console.error(message); process.exit(1) }

const text = { type: 'string' }
const { values: v, positionals: [file] } = parseArgs({
  allowPositionals: true,
  options: { id: text, series: text, title: text, alt: text, credit: text },
})
const site = JSON.parse(readFileSync(SITE, 'utf8'))
if (!file) fail('Give the path of a photo first.')
for (const name of ['id', 'series', 'title', 'alt']) if (!v[name]) fail(`Missing --${name}`)
if (!/^[a-z0-9-]+$/.test(v.id)) fail('--id may only use lowercase letters, digits and hyphens')
if (!site.series.some((s) => s.id === v.series)) fail(`--series must be one of: ${site.series.map((s) => s.id).join(', ')}`)

let info
for (const width of [800, 2000]) {
  const out = new URL(`../public/photos/${v.id}-${width}.webp`, import.meta.url).pathname
  info = await sharp(file).rotate().resize({ width, withoutEnlargement: true }).webp({ quality: 80 }).toFile(decodeURIComponent(out))
}
const photo = { id: v.id, series: v.series, title: v.title, alt: v.alt, width: info.width, height: info.height }
if (v.credit) photo.credit = v.credit

// Reusing an id replaces that photo in place.
const at = site.photos.findIndex((p) => p.id === v.id)
if (at < 0) site.photos.push(photo)
else site.photos[at] = photo
writeFileSync(SITE, JSON.stringify(site, null, 2) + '\n')
console.log(`Added ${v.id} (${info.width}x${info.height})`)
