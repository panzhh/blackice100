import { useState } from 'react'
import { Link } from 'react-router-dom'
import site, { byId, useLang, useTitle } from '../site.js'
import Photo from '../components/Photo.jsx'
import BookingDialog from '../components/BookingDialog.jsx'
import Shape from '../components/Shape.jsx'

const words = {
  en: {
    switch: '中文',
    title: 'Services',
    intro: site.booking.payUrl ? 'Pick a service, choose a time and pay online. Prices are in US dollars.' : 'Pick a service, choose a time and send your request. You pay nothing now. Prices are in US dollars.',
    session: 'Session',
    illustration: 'Illustration',
    extra: (price) => `Extra time ${price} an hour`,
    book: 'Book',
    ask: 'Ask about this',
    askName: (name) => `Ask about ${name}`,
    see: 'See photos',
    seeName: (name) => `See ${name} photos`,
  },
  zh: {
    switch: 'English',
    title: '服务与价格',
    intro: site.booking.payUrl ? '选择服务和时间，然后在线付款。价格均为美元。' : '选择服务和时间，然后提交预约申请，现在无需付款。价格均为美元。',
    session: '报价',
    illustration: '示意图',
    extra: (price) => `加时 ${price}/小时`,
    book: '预约',
    ask: '咨询',
    askName: (name) => `咨询：${name}`,
    see: '查看照片',
    seeName: (name) => `查看照片：${name}`,
  },
}

// Amounts are stored once, so both languages always show the same prices.
const inChinese = (s) => ({ ...s, ...s.zh, prices: s.prices.map((p, i) => ({ ...p, ...s.zh.prices[i] })) })

export default function Services() {
  const [zh, switchLang] = useLang()
  const t = words[zh ? 'zh' : 'en']
  const [booking, setBooking] = useState(null)
  useTitle(t.title)
  return (
    <div className="translated" lang={zh ? 'zh-CN' : 'en'}>
      <div className="page top">
        <Shape type="loops" className="blush t1" />
        <h1><mark>{t.title}</mark></h1>
        <p>{t.intro}</p>
        <button className="lang" lang={zh ? 'en' : 'zh-CN'} onClick={switchLang}>{t.switch}</button>
      </div>
      {(zh ? site.services.map(inChinese) : site.services).map((s) => (
        <section key={s.id} id={s.id} className="service">
          <figure>
            <Photo photo={byId(s.cover)} sizes="(max-width: 800px) 90vw, 45vw" style={{ objectPosition: byId(s.cover).focus }} />
            {byId(s.cover).illustration && <figcaption>{t.illustration}</figcaption>}
          </figure>
          <div>
            <h2>{s.name}</h2>
            <p>{s.text}</p>
            <dl className="prices">
              {s.prices.map((p) => (
                <div key={p.id}>
                  <dt>{p.name ?? t.session}</dt>
                  <dd><strong>{p.price}</strong> {p.covers}{p.extra && <small>{t.extra(p.extra)}</small>}
                    <button className="button clay" onClick={() => setBooking({ service: s.id, option: p.id })} aria-label={[t.book, s.name, p.name].filter(Boolean).join(' ')}>{t.book}</button>
                  </dd>
                </div>
              ))}
            </dl>
            {s.includes.length > 0 && <ul>{s.includes.map((x) => <li key={x}>{x}</li>)}</ul>}
            <p className="actions">
              <Link className="arrow" to={`/contact?kind=${s.id}${zh ? '&lang=zh' : ''}`} aria-label={t.askName(s.name)}>{t.ask}</Link>
              {s.gallery && <Link className="arrow" to="/gallery" aria-label={t.seeName(s.name)}>{t.see}</Link>}
            </p>
          </div>
        </section>
      ))}
      {booking && <BookingDialog item={booking} onClose={() => setBooking(null)} />}
    </div>
  )
}
