import { useImageGroup } from '../hooks/useImageGroup'
import { useLocale } from '../app/LocaleProvider'
import { SignatureStage, navigate } from './SignatureStage'
import { useProductTransition } from '../hooks/useProductTransition'
import { pastas } from '../data/localRepository'
import { price } from '../data/format'
import { Icon } from '../components/Icon'

const selection = [...pastas].sort(
  (a, b) => Number(b.id === 'carbonara') - Number(a.id === 'carbonara'),
)

export function Pasta() {
  const { t, locale } = useLocale()
  const [plate, ready] = useImageGroup('42px')
  const exchange = useProductTransition(selection)
  const { item, select, next } = exchange
  return (
    <section id="pasta" className="pasta" aria-labelledby="pasta-title" tabIndex="-1">
      <div className="wrap pasta-layout">
        <h2 id="pasta-title">
          <em>{t.menu.pasta}</em>
        </h2>
        <div className="pasta-plate" ref={plate}>
          {ready ? (
            <SignatureStage exchange={exchange} pasta />
          ) : (
            <div className="scene" aria-hidden="true" />
          )}
          <p className="gesture">
            <svg
              width="37"
              height="15"
              viewBox="0 0 37 15"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              aria-hidden="true"
            >
              <path d="M7 2 2 7.5 7 13M30 2l5 5.5-5 5.5M2 7.5h33" />
            </svg>
            {t.ui.drag}
          </p>
        </div>
        <div className="pasta-info" role="status" aria-atomic="true" data-pasta={item.id}>
          <h3>
            <span>{item.name}</span>
            <span>{price(item, locale, t.ui.confirm)}</span>
          </h3>
          <p>{item.ingredients[locale].join(', ')}</p>
        </div>
        <div className="pasta-picker" onKeyDown={navigate} role="group" aria-label={t.ui.pickPasta}>
          {selection.map((dish) => (
            <button
              key={dish.id}
              data-choice={dish.id}
              aria-pressed={dish.id === item.id}
              aria-busy={dish.id === next?.id}
              onClick={() => select(dish.id)}
            >
              <img
                alt=""
                src={dish.preview}
                width="128"
                height="128"
                loading="lazy"
                onError={(e) => (e.currentTarget.style.visibility = 'hidden')}
              />
              <span>{dish.name}</span>
              {dish.id === item.id && <Icon name="check" />}
            </button>
          ))}
        </div>
        <p className="pasta-note" id="pasta-note">
          {t.ui.conceptNote}
        </p>
      </div>
    </section>
  )
}
