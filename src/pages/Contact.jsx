import { useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import site, { useTitle } from '../site.js'
import Shape from '../components/Shape.jsx'

const check = (d) => ({
  ...(!d.name.trim() && { name: 'Please enter your name.' }),
  ...(!d.message.trim() && { message: 'Please add a line or two about what you’d like.' }),
})

// There is no server: the form writes an email for the visitor to send from their own account.
export default function Contact() {
  const [params] = useSearchParams()
  const [errors, setErrors] = useState({})
  const [draft, setDraft] = useState('')
  const [copied, setCopied] = useState('')
  const form = useRef(null)
  useTitle('Contact')
  const asked = site.services.find((s) => s.id === params.get('kind'))?.name ?? ''

  const submit = (e) => {
    e.preventDefault()
    const d = Object.fromEntries(new FormData(form.current))
    const found = check(d)
    setErrors(found)
    if (Object.keys(found).length) {
      form.current.elements[Object.keys(found)[0]].focus()
      return
    }
    const body = [d.message.trim(), '', d.kind && `Session: ${d.kind}`, d.date.trim() && `Date: ${d.date.trim()}`, `From: ${d.name.trim()}`]
      .filter((line, i) => i === 1 || line).join('\n')
    setCopied('')
    setDraft(body)
    const subject = `${d.kind || 'Photo session'} enquiry from ${d.name.trim()}`
    window.location.href = `mailto:${site.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body.replaceAll('\n', '\r\n'))}`
  }
  const copy = () => navigator.clipboard.writeText(draft).then(
    () => setCopied('Copied'),
    () => setCopied('Couldn’t copy. Select the text above instead.'),
  )
  const invalid = (name) => ({ 'aria-invalid': !!errors[name], 'aria-describedby': errors[name] ? `${name}-error` : undefined })
  const error = (name) => errors[name] && <p className="error" id={`${name}-error`}>{errors[name]}</p>

  return (
    <div className="contact">
      <div>
        <h1 className="script">Let’s talk!</h1>
        <p>Tell me what you’re celebrating. If you haven’t picked a date or a place yet, that’s fine.</p>
        <p>You can also write to me directly at <a href={`mailto:${site.email}`}>{site.email}</a>.</p>
        <Shape type="flower" className="c1" />
      </div>
      <form ref={form} onSubmit={submit} noValidate>
        <div>
          <label htmlFor="name">Your name</label>
          <input id="name" name="name" autoComplete="name" {...invalid('name')} />
          {error('name')}
        </div>
        <div>
          <label htmlFor="kind">What’s the occasion?</label>
          <select id="kind" name="kind" defaultValue={asked}>
            <option value="">Not sure yet</option>
            {site.services.map((s) => <option key={s.id}>{s.name}</option>)}
            <option>Something else</option>
          </select>
        </div>
        <div>
          <label htmlFor="date">Date (optional)</label>
          <input id="date" name="date" placeholder="A date, a month or “sometime in spring”" />
        </div>
        <div>
          <label htmlFor="message">Tell me a bit more</label>
          <textarea id="message" name="message" rows={5} {...invalid('message')} />
          {error('message')}
        </div>
        <button className="button clay">Write the email</button>
        <p className="note">This opens your email app with the message filled in, ready to send.</p>
        {draft && (
          <div className="draft" role="status">
            <p>Your email app should be open. Press send there to finish. If nothing opened, copy this and email it to {site.email}:</p>
            <pre>{draft}</pre>
            <button type="button" className="button" onClick={copy}>Copy message</button> {copied}
          </div>
        )}
      </form>
    </div>
  )
}
