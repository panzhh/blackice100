// Coupon codes, kept in a private Cloudflare database (never in this repository).
//   node scripts/coupons.js add 5 '$50'     five new codes for $50 off
//   node scripts/coupons.js add 1 20%       one new code for 20% off
//   node scripts/coupons.js add 1 test      a code for your own testing: any order costs $0.50 (the least Stripe takes),
//                                           it keeps working, and its orders are not booked
//   node scripts/coupons.js list            every code, and the order that used it
//   node scripts/coupons.js restore CODE    make a used code work again
//   node scripts/coupons.js remove CODE     delete a code
// The local preview has no coupon database, so codes can only be tried on the live website.
import { execFileSync } from 'node:child_process'
import { randomInt } from 'node:crypto'
import { fileURLToPath } from 'node:url'

const stop = (why) => { console.error(why); process.exit(1) }
function run(sql) {
  const out = execFileSync('npx', ['--yes', 'wrangler', 'd1', 'execute', 'DB', '--remote', '--json', '--config', 'payments/wrangler.jsonc', '--env=', '--command', sql],
    { cwd: fileURLToPath(new URL('..', import.meta.url)), encoding: 'utf8', env: { ...process.env, WRANGLER_HIDE_BANNER: 'true', WRANGLER_SEND_METRICS: 'false' } })
  return JSON.parse(out)[0]
}

const [what, a, b] = process.argv.slice(2)
if (what === 'add') {
  const count = Number(a)
  const [, dollars, percent] = /^(?:\$(\d+)|(\d+)%)$/.exec(b ?? '') ?? []
  if (!Number.isInteger(count) || count < 1 || count > 200) stop('How many codes? Choose 1 to 200.')
  // The cheapest service is $499, so an order can never become free.
  const price = b === 'test' ? 0.5 : null
  if (!price && !(dollars > 0 && dollars <= 400) && !(percent > 0 && percent <= 90)) stop('The discount must be like $50 (at most $400), 20% (at most 90%) or the word test.')
  const codes = Array.from({ length: count }, () => String(randomInt(1e9, 1e10)))
  run(`INSERT INTO coupons (code, percent, amount, price) VALUES ${codes.map((c) => `('${c}', ${percent ?? 'NULL'}, ${dollars ?? 'NULL'}, ${price ?? 'NULL'})`).join(', ')}`)
  console.log(codes.map((c) => `${c}  ${price ? 'test code, $0.50' : `${b} off`}`).join('\n'))
} else if (what === 'list') {
  for (const c of run('SELECT * FROM coupons ORDER BY rowid').results) console.log(`${c.code}  ${c.price ? 'test code, $0.50' : `${c.percent ? `${c.percent}%` : `$${c.amount}`} off`}  ${c.used_by ? `used by order ${c.used_by}, ${c.used_at}` : 'not used'}`)
} else if ((what === 'restore' || what === 'remove') && /^\d{10}$/.test(a)) {
  const { meta } = run(what === 'restore' ? `UPDATE coupons SET used_by = NULL, used_at = NULL, session = NULL WHERE code = '${a}'` : `DELETE FROM coupons WHERE code = '${a}'`)
  console.log(meta.changes ? 'Done.' : 'No such code.')
} else stop('Use: add COUNT DISCOUNT, list, restore CODE or remove CODE')
