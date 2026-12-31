import { useState } from 'react'
import { Link } from 'react-router-dom'
import Shape from './Shape.jsx'
import content from '../photographer.json'
import works from '../works.json'
import { useLang } from '../site.js'

export default function Photographer() {
  const [zh, switchLang] = useLang()
  const [paused, setPaused] = useState(false)
  const lang = zh ? 'zh' : 'en'
  const t = content[lang]

  return (
    <article className="translated" lang={zh ? 'zh-CN' : 'en'}>
      <section className="who">
        <img src="/works/yan-ronghei.webp" alt={t.portrait} width="684" height="607" />
        <div>
          <button className="lang" lang={zh ? 'en' : 'zh-CN'} onClick={switchLang}>
            {t.switch}
          </button>
          <h1>{t.title}</h1>
          <p className="alias">{t.alias}</p>
          {t.intro.map((p) => <p key={p}>{p}</p>)}
          <p className="message">{t.message}</p>
        </div>
      </section>

      <section className="works">
        <img className="studio" src="/works/black100-logo.webp" alt={t.logo} width="444" height="880" loading="lazy" />
        <h2><mark>{t.worksTitle}</mark></h2>
        <p className="works-note">{t.worksNote}</p>
        <button className="lang motion" onClick={() => setPaused(!paused)}>{paused ? t.play : t.pause}</button>
        <ul className={paused ? 'grid wall paused' : 'grid wall'}>
          {works.map((w) => (
            <li key={w.id} style={{ '--ratio': w.width / w.height }}>
              <img src={`/works/${w.id}.webp`} alt={w.alt[lang]} width={w.width} height={w.height} loading="lazy" />
              {w.brand && <span>{w.brand[lang]}</span>}
            </li>
          ))}
        </ul>
      </section>

      <figure className="saying">
        <blockquote>{t.quote}</blockquote>
        <figcaption>{t.quoteBy}</figcaption>
      </figure>

      <section className="values">
        <Shape type="flower" className="honey v1" />
        <h2>{t.valuesTitle}</h2>
        <ul>{t.values.map((v) => <li key={v.name}><h3>{v.name}</h3><p>{v.text}</p></li>)}</ul>
        <Link className="button clay" to={`/contact${zh ? '?lang=zh' : ''}`}>{t.contact}</Link>
      </section>
    </article>
  )
}
