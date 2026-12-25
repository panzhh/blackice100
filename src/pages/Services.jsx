import { Link } from 'react-router-dom'
import site, { byId, useLang, useTitle } from '../site.js'
import Photo from '../components/Photo.jsx'
import Shape from '../components/Shape.jsx'

const words = {
  en: {
    switch: '中文',
    title: 'Services',
    intro: 'Prices are in US dollars. If you’d like longer, extra time is charged by the hour.',
    session: 'Session',
    extra: (price) => `Extra time ${price} an hour`,
    ask: 'Ask about this',
    askName: (name) => `Ask about ${name}`,
    see: 'See photos',
    seeName: (name) => `See ${name} photos`,
  },
  zh: {
    switch: 'English',
    title: '服务与价格',
    intro: '价格均为美元。如需延长拍摄，加时按小时收费。',
    session: '报价',
    extra: (price) => `加时 ${price}/小时`,
    ask: '咨询预约',
    askName: (name) => `咨询预约：${name}`,
    see: '查看照片',
    seeName: (name) => `查看照片：${name}`,
  },
}

// Amounts are stored once, so both languages always show the same prices.
const inChinese = (s) => ({ ...s, ...s.zh, prices: s.prices.map((p, i) => ({ ...p, ...s.zh.prices[i] })) })

export default function Services() {
  const [zh, switchLang] = useLang()
  const t = words[zh ? 'zh' : 'en']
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
          <Photo photo={byId(s.cover)} sizes="(max-width: 800px) 90vw, 45vw" />
          <div>
            <h2>{s.name}</h2>
            <p>{s.text}</p>
            <dl className="prices">
              {s.prices.map((p) => (
                <div key={p.price}>
                  <dt>{p.name ?? t.session}</dt>
                  <dd><strong>{p.price}</strong> {p.covers}{p.extra && <small>{t.extra(p.extra)}</small>}</dd>
                </div>
              ))}
            </dl>
            <ul>{s.includes.map((x) => <li key={x}>{x}</li>)}</ul>
            <p className="actions">
              <Link className="button" to={`/contact?kind=${s.id}${zh ? '&lang=zh' : ''}`} aria-label={t.askName(s.name)}>{t.ask}</Link>
              {s.series && <Link className="arrow" to={`/gallery?series=${s.series}`} aria-label={t.seeName(s.name)}>{t.see}</Link>}
            </p>
          </div>
        </section>
      ))}
    </div>
  )
}
