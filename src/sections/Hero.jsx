import { useLocale } from '../app/LocaleProvider'
import { useProductTransition } from '../hooks/useProductTransition'
import { price } from '../data/format'
import { Arrow } from '../components/Arrow'
import { SignatureStage } from './SignatureStage'

export function Hero() {
  const { locale, t } = useLocale()
  const exchange = useProductTransition()
  const { item } = exchange
  const [line, accent] = t.hero.heading.split('\n')
  return (
    <section id="home" className="hero wrap" aria-labelledby="headline" tabIndex="-1">
      <div className="intro">
        <p className="label">{t.hero.eyebrow}</p>
        <h1 id="headline">
          {line}
          <br />
          <em>{accent}</em>
        </h1>
        <p className="lead">{t.hero.body}</p>
        <div className="links">
          <a className="button primary" href="#menu">
            {t.hero.menu}
            <Arrow direction="down" />
          </a>
          <a className="button" href="#visit">
            {t.hero.visit}
            <Arrow />
          </a>
        </div>
      </div>
      <SignatureStage exchange={exchange} />
      <div className="details">
        <p className="label">
          {t.signature.heading} · {t.signature.label}
        </p>
        <div role="status" aria-atomic="true" data-product={item.id}>
          <h2 className="dish">
            <span>{item.name}</span>
            <span>{price(item, locale, t.ui.confirm)}</span>
          </h2>
          <p className="ingredients">{item.ingredients[locale].join(', ')}</p>
        </div>
        <p className="notice">{t.signature.priceNotice}</p>
      </div>
    </section>
  )
}
