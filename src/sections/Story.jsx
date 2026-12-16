import { useLocale } from '../app/LocaleProvider'
import mosaic from '../assets/icons/mosaic.svg'

export function Story() {
  const { t } = useLocale()
  return (
    <section className="story" id="story" aria-labelledby="story-title" tabIndex="-1">
      <div className="wrap section pair">
        <div>
          <p className="label">{t.ui.inspiration}</p>
          <h2 id="story-title">{t.story.heading}</h2>
          <p>{t.story.body}</p>
        </div>
        <img src={mosaic} alt="" width="400" height="240" />
      </div>
    </section>
  )
}
