import Shape from './Shape.jsx'
import content from '../photographer.json'
import { useLang } from '../site.js'

export default function Photographer() {
  const [zh, switchLang] = useLang()
  const t = content[zh ? 'zh' : 'en']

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
        <h2><mark>{t.worksTitle}</mark></h2>
        <p className="works-note">{t.worksNote}</p>
        <ul>
          {t.works.map((w) => (
            <li key={w.id}>
              <img src={`/works/${w.id}.webp`} alt="" width={w.width} height={w.height} loading="lazy" />
              <p className="kind">{w.kind}</p>
              <h3>{w.name}</h3>
              <p>{w.text}</p>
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
        <h2>{t.beliefTitle}</h2>
        <ul>{t.beliefs.map((b) => <li key={b.name}><h3>{b.name}</h3><p>{b.text}</p></li>)}</ul>
      </section>
    </article>
  )
}
