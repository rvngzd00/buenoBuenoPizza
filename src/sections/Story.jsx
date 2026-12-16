import { useState } from 'react'
import { useLocale } from '../app/LocaleProvider'
import oven from '../assets/table/oven.webp'

export function Story() {
  const { t } = useLocale()
  const [chapter, setChapter] = useState('dough')
  return (
    <section className="story" id="story" aria-labelledby="story-title" tabIndex="-1">
      <div className="wrap section pair">
        <figure>
          <img src={oven} alt="" width="1050" height="700" loading="lazy" />
          <figcaption>{t.ui.print}</figcaption>
        </figure>
        <div>
          <h2 id="story-title">{t.story.heading}</h2>
          <div className="chapters" role="group" aria-label={t.nav.story}>
            {['dough', 'oven'].map((id) => (
              <button key={id} onClick={() => setChapter(id)} aria-pressed={chapter === id}>
                {t.ui[id]}
              </button>
            ))}
          </div>
          <p role="status">
            <span key={chapter}>{t.ui[chapter + 'Copy']}</span>
          </p>
        </div>
      </div>
    </section>
  )
}
