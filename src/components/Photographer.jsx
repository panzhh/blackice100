import { useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import Shape from './Shape.jsx'
import WorkIcon from './WorkIcon.jsx'
import content from '../photographer.json'

export default function Photographer() {
  // The language is in the URL, so the Chinese page can be shared: /about/?lang=zh#photographer
  const [params] = useSearchParams()
  const { hash } = useLocation()
  const navigate = useNavigate()
  const lang = params.get('lang') === 'zh' ? 'zh' : 'en'
  const t = content[lang]
  // Keeping the hash stops the page from jumping when the language changes.
  const switchLang = () => navigate({ search: lang === 'zh' ? '' : '?lang=zh', hash }, { replace: true, preventScrollReset: true })

  return (
    <article id="photographer" className="person" lang={lang === 'zh' ? 'zh-CN' : 'en'}>
      <section className="who">
        <div className="name" lang="zh-CN" aria-hidden="true">
          <Shape type="blob" className="honey" />
          <span>岩熔黑</span>
        </div>
        <div>
          <button lang={lang === 'zh' ? 'en' : 'zh-CN'} onClick={switchLang}>
            {t.switch}
          </button>
          <h2>{t.title}</h2>
          <p className="alias">{t.alias}</p>
          {t.intro.map((p) => <p key={p}>{p}</p>)}
          <p className="tribute">{t.note}</p>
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
