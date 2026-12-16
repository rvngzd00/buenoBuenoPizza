import { useLocale } from '../app/LocaleProvider'
import { price } from '../data/format'
import { Icon } from '../components/Icon'
import { SignatureStage, Choices } from './SignatureStage'

export function Hero({ exchange }) {
  const { locale, t } = useLocale()
  const { item } = exchange
  const [first, second, accent] = t.ui.title
  return (
    <section id="home" className="hero" aria-labelledby="headline" tabIndex="-1">
      <div className="table-layout">
        <div className="intro">
          <a className="label location" href="#visit">
            <Icon name="pin" />
            {t.hero.eyebrow}
          </a>
          <h1 id="headline">
            {first} <span>{second}</span>{' '}
            <em>
              {accent}
              <svg viewBox="0 0 260 17" preserveAspectRatio="none" aria-hidden="true">
                <path
                  d="M1 14Q77 -3 192 3Q232 4 258 11Q244 9 228 9Q120 0 4 16ZM72 16Q145 5 224 12Q151 10 72 16"
                  fill="currentColor"
                />
              </svg>
            </em>
          </h1>
          <p className="lead">{t.ui.lead}</p>
          <a className="button primary" href="#menu">
            <Icon name="book" />
            {t.hero.menu}
          </a>
        </div>
        <SignatureStage exchange={exchange} />
        <Choices exchange={exchange} />
        <div className="details">
          <div role="status" aria-atomic="true" data-product={item.id}>
            <h2 className="dish">
              <span>{item.name}</span>
              <span>{price(item, locale, t.ui.confirm)}</span>
            </h2>
            <p className="ingredients">{item.ingredients[locale].join(', ')}</p>
          </div>
        </div>
        <p className="notice" id="disclosure">
          {t.ui.conceptNote}
        </p>
      </div>
    </section>
  )
}
