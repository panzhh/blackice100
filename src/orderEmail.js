import site from './site.js'

// What the visitor typed at checkout, kept until the tab is closed.
export const DETAILS = 'blackice100-details'

// Emails an order to the studio through Web3Forms. The key only allows writing to the studio's own inbox.
export async function sendOrder({ subject, name, email, text }) {
  const res = await fetch('https://api.web3forms.com/submit', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({ access_key: site.booking.formKey, subject, from_name: site.name, name, email, message: text }),
    signal: AbortSignal.timeout(20000),
  })
  if (!res.ok || !(await res.json()).success) throw new Error('not accepted')
}
