import { useDishDrag } from '../hooks/useDishDrag'
import { useLocale } from '../app/LocaleProvider'
import { features } from '../data/localRepository'

export function navigate(e) {
  if (!['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(e.key)) return
  e.preventDefault()
  const buttons = [...e.currentTarget.querySelectorAll('button')]
  const step = ['ArrowLeft', 'ArrowUp'].includes(e.key) ? -1 : 1
  const target = buttons[(buttons.indexOf(e.target) + step + buttons.length) % buttons.length]
  target.focus()
  target.click()
}

export function Choices({ exchange }) {
  const { t } = useLocale()
  const { item, select, next } = exchange
  return (
    <div className="choices" role="group" aria-label={t.ui.pick} onKeyDown={navigate}>
      <span className="label table-name">{t.ui.table}</span>
      <p className="pick">{t.ui.pick}</p>
      <div className="controls">
        {features.map((pizza) => (
          <button
            key={pizza.id}
            data-choice={pizza.id}
            aria-pressed={item.id === pizza.id}
            aria-busy={next?.id === pizza.id}
            onClick={() => select(pizza.id)}
          >
            <img
              src={pizza.preview}
              alt=""
              width="128"
              height="128"
              fetchPriority="low"
              onError={(e) => (e.currentTarget.style.visibility = 'hidden')}
            />
            <span>{pizza.name}</span>
            <svg
              viewBox="0 0 260 80"
              preserveAspectRatio="none"
              aria-hidden="true"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <path d="M216 10 C159 -6 15 3 6 39 S148 85 228 63 S220 -4 105 6" />
            </svg>
          </button>
        ))}
      </div>
    </div>
  )
}

export function SignatureStage({ exchange, pasta = false }) {
  const { t } = useLocale()
  const { item, next, failed, layer, pending, shadow, step, onError } = exchange
  const drag = useDishDrag(step)
  const label = pasta ? t.ui.pickPasta : t.ui.table
  return (
    <figure
      className="scene"
      aria-label={label + ' · ' + t.ui.drag}
      aria-describedby={pasta ? 'pasta-note' : 'disclosure'}
      {...drag}
    >
      {!pasta && <div className="plate" />}
      <div className="contact" ref={shadow} hidden={failed} />
      <div className="depth">
        <div className="food" ref={layer}>
          {failed ? (
            <span>
              {item.name}
              <small>{t.ui.fallback}</small>
            </span>
          ) : (
            <img
              key={item.id}
              {...item.image}
              fetchPriority={pasta ? 'low' : 'high'}
              loading={pasta ? 'lazy' : 'eager'}
              draggable={false}
              alt={
                (pasta ? t.ui.pastaPhoto : t.ui.photo) + ' · ' + item.name + ' · ' + t.ui.concept
              }
              onError={onError}
            />
          )}
          {next && (
            <img
              key={next.id}
              {...next.image}
              ref={pending}
              className="pending"
              alt=""
              aria-hidden="true"
            />
          )}
        </div>
      </div>
    </figure>
  )
}
