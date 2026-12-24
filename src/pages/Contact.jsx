import { useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import site, { useLang, useTitle } from '../site.js'
import Shape from '../components/Shape.jsx'

const words = {
  en: {
    switch: '中文',
    page: 'Contact',
    title: 'Let’s talk!',
    intro: 'Tell me what you’re celebrating. If you haven’t picked a date or a place yet, that’s fine.',
    direct: 'You can also write to me directly at ',
    stop: '.',
    name: 'Your name',
    kind: 'What’s the occasion?',
    unsure: 'Not sure yet',
    other: 'Something else',
    date: 'Date (optional)',
    dateHint: 'A date, a month or “sometime in spring”',
    message: 'Tell me a bit more',
    submit: 'Write the email',
    note: 'This opens your email app with the message filled in, ready to send.',
    errors: { name: 'Please enter your name.', message: 'Please add a line or two about what you’d like.' },
    mail: { kind: 'Session: ', date: 'Date: ', from: 'From: ' },
    subject: (kind, name) => `${kind || 'Photo session'} enquiry from ${name}`,
    opened: `Your email app should be open. Press send there to finish. If nothing opened, copy this and email it to ${site.email}:`,
    copy: 'Copy message',
    copied: 'Copied',
    copyFailed: 'Couldn’t copy. Select the text above instead.',
  },
  zh: {
    switch: 'English',
    page: '联系我们',
    title: '联系我们',
    intro: '告诉我们您想拍什么。日期和地点还没定也没关系。',
    direct: '您也可以直接发邮件至 ',
    stop: '。',
    name: '您的姓名',
    kind: '想拍哪一类？',
    unsure: '还没想好',
    other: '其他',
    date: '日期（选填）',
    dateHint: '具体日期、月份，或“春天”都可以',
    message: '请简单说说您的需求',
    submit: '生成邮件',
    note: '点击后会打开您的邮件应用，内容已经填好，您确认后发送即可。',
    errors: { name: '请填写您的姓名。', message: '请简单写一两句您的需求。' },
    mail: { kind: '拍摄类型：', date: '日期：', from: '姓名：' },
    subject: (kind, name) => `拍摄咨询：${kind ? `${kind}，` : ''}${name}`,
    opened: `您的邮件应用应该已经打开，请在那里点击发送。如果没有打开，请复制以下内容，发送至 ${site.email}：`,
    copy: '复制内容',
    copied: '已复制',
    copyFailed: '复制失败，请手动选中上面的文字。',
  },
}

// There is no server: the form writes an email for the visitor to send from their own account.
export default function Contact() {
  const [params] = useSearchParams()
  const [zh, switchLang] = useLang()
  const t = words[zh ? 'zh' : 'en']
  const [missing, setMissing] = useState([])
  const [draft, setDraft] = useState('')
  const [copied, setCopied] = useState('')
  const form = useRef(null)
  useTitle(t.page)
  const kinds = [...site.services.map((s) => ({ id: s.id, name: zh ? s.zh.name : s.name })), { id: 'other', name: t.other }]
  const asked = kinds.find((k) => k.id === params.get('kind'))?.id ?? ''

  const submit = (e) => {
    e.preventDefault()
    const d = Object.fromEntries(new FormData(form.current))
    const empty = ['name', 'message'].filter((k) => !d[k].trim())
    setMissing(empty)
    if (empty.length) {
      form.current.elements[empty[0]].focus()
      return
    }
    const kind = kinds.find((k) => k.id === d.kind)?.name
    const body = [d.message.trim(), '', kind && t.mail.kind + kind, d.date.trim() && t.mail.date + d.date.trim(), t.mail.from + d.name.trim()]
      .filter((line, i) => i === 1 || line).join('\n')
    setCopied('')
    setDraft(body)
    const subject = t.subject(kind, d.name.trim())
    window.location.href = `mailto:${site.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body.replaceAll('\n', '\r\n'))}`
  }
  const copy = () => navigator.clipboard.writeText(draft).then(
    () => setCopied('copied'),
    () => setCopied('copyFailed'),
  )
  const invalid = (name) => ({ 'aria-invalid': missing.includes(name), 'aria-describedby': missing.includes(name) ? `${name}-error` : undefined })
  const error = (name) => missing.includes(name) && <p className="error" id={`${name}-error`}>{t.errors[name]}</p>

  return (
    <div className="contact translated" lang={zh ? 'zh-CN' : 'en'}>
      <div>
        <button className="lang" lang={zh ? 'en' : 'zh-CN'} onClick={switchLang}>{t.switch}</button>
        <h1 className="script">{t.title}</h1>
        <p>{t.intro}</p>
        <p>{t.direct}<a href={`mailto:${site.email}`}>{site.email}</a>{t.stop}</p>
        <Shape type="flower" className="c1" />
      </div>
      <form ref={form} onSubmit={submit} noValidate>
        <div>
          <label htmlFor="name">{t.name}</label>
          <input id="name" name="name" autoComplete="name" {...invalid('name')} />
          {error('name')}
        </div>
        <div>
          <label htmlFor="kind">{t.kind}</label>
          <select id="kind" name="kind" defaultValue={asked}>
            <option value="">{t.unsure}</option>
            {kinds.map((k) => <option key={k.id} value={k.id}>{k.name}</option>)}
          </select>
        </div>
        <div>
          <label htmlFor="date">{t.date}</label>
          <input id="date" name="date" placeholder={t.dateHint} />
        </div>
        <div>
          <label htmlFor="message">{t.message}</label>
          <textarea id="message" name="message" rows={5} {...invalid('message')} />
          {error('message')}
        </div>
        <button className="button clay">{t.submit}</button>
        <p className="note">{t.note}</p>
        {draft && (
          <div className="draft" role="status">
            <p>{t.opened}</p>
            <pre>{draft}</pre>
            <button type="button" className="button" onClick={copy}>{t.copy}</button> {t[copied]}
          </div>
        )}
      </form>
    </div>
  )
}
