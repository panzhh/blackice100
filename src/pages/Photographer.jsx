import { useSearchParams } from 'react-router-dom'
import { useTitle } from '../site.js'
import Shape from '../components/Shape.jsx'
import WorkIcon from '../components/WorkIcon.jsx'
import content from '../photographer.json'

export default function Photographer() {
  // The language is in the URL, so the Chinese page can be shared: /photographer/?lang=zh
  const [params, setParams] = useSearchParams()
  const lang = params.get('lang') === 'zh' ? 'zh' : 'en'
  const t = content[lang]
  useTitle(t.title)

  return (
    <article className="person" lang={lang === 'zh' ? 'zh-CN' : 'en'}>
      <section className="who">
        <div className="name" lang="zh-CN" aria-hidden="true">
          <Shape type="blob" className="honey" />
          <span>岩熔黑</span>
        </div>
        <div>
          <button lang={lang === 'zh' ? 'en' : 'zh-CN'} onClick={() => setParams(lang === 'zh' ? {} : { lang: 'zh' }, { replace: true, preventScrollReset: true })}>
            {t.switch}
          </button>
          <h1>{t.title}</h1>
          <p className="alias">{t.alias}</p>
          {t.intro.map((p) => <p key={p}>{p}</p>)}
        </div>
      </section>

      <section className="story">
        <Shape type="waves" className="p1" />
        <h2>{t.storyTitle}</h2>
        <ol>
          {t.story.map((s) => (
            <li key={s.when}><b>{s.when}</b><div><h3>{s.name}</h3><p>{s.text}</p></div></li>
          ))}
        </ol>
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

      <section className="sources">
        <h2>{t.sources}</h2>
        <ul lang="zh-CN">{content.links.map((l) => <li key={l.url}><a href={l.url}>{l.name}</a></li>)}</ul>
      </section>
    </article>
  )
}
