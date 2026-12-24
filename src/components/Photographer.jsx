import Shape from './Shape.jsx'
import WorkIcon from './WorkIcon.jsx'
import content from '../photographer.json'
import { useLang } from '../site.js'

export default function Photographer() {
  const [zh, switchLang] = useLang()
  const t = content[zh ? 'zh' : 'en']

  return (
    <article className="translated" lang={zh ? 'zh-CN' : 'en'}>
      <section className="who">
        <div className="name" lang="zh-CN" aria-hidden="true">
          <Shape type="blob" className="honey" />
          <span>岩熔黑</span>
        </div>
        <div>
          <button className="lang" lang={zh ? 'en' : 'zh-CN'} onClick={switchLang}>
            {t.switch}
          </button>
          <h1>{t.title}</h1>
          <p className="alias">{t.alias}</p>
          {t.intro.map((p) => <p key={p}>{p}</p>)}
          <p className="member">{t.note}</p>
        </div>
      </section>

      <section className="works">
        <h2><mark>{t.worksTitle}</mark></h2>
        <ul>
          {t.works.map((w) => (
            <li key={w.icon}>
              <WorkIcon name={w.icon} />
              <p className="kind">{w.kind}</p>
              <h3>{w.name}</h3>
              <p>{w.text}</p>
              <a href={w.url} aria-label={`${t.see}: ${w.name}`}>{t.see}</a>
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
