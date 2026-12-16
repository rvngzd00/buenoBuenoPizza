import { useRef } from 'react'
import { useLocale } from '../app/LocaleProvider'
import { number } from '../data/format'
import { Arrow } from '../components/Arrow'

export function SignatureStage({ exchange }) {
  const { t } = useLocale()
  const { item, next, index, total, failed, layer, pending, shadow, step, onError } = exchange
  const start = useRef(null)
  function swipe(e) {
    const from = start.current
    start.current = null
    if (!from || e.changedTouches.length !== 1) return
    const dx = e.changedTouches[0].clientX - from.clientX
    const dy = e.changedTouches[0].clientY - from.clientY
    if (Math.abs(dx) > Math.max(48, Math.abs(dy))) step(dx < 0 ? 1 : -1)
  }
  function keys(e) {
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      e.preventDefault()
      step(e.key === 'ArrowLeft' ? -1 : 1)
    }
  }

  return (
    <figure className="signature" aria-label={t.signature.label} onKeyDown={keys}>
      <div
        className="scene"
        onTouchStart={(e) => {
          start.current = e.touches.length === 1 ? e.touches[0] : null
        }}
        onTouchEnd={swipe}
      >
        <div className="plate" />
        <div className="contact" ref={shadow} hidden={failed} />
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
              fetchPriority={index === 0 ? 'high' : 'auto'}
              alt={t.ui.photo + ' · ' + item.name + ' · ' + t.ui.concept}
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
        <span className="inscription" aria-hidden="true">
          {t.signature.heading}
          <svg
            width="61"
            height="42"
            viewBox="0 0 61 42"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.35"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M57 3Q54 31 5 35m10-9L4 35l13 4" />
          </svg>
        </span>
      </div>
      <div className="controls" data-loading={!!next}>
        <button onClick={() => step(-1)} aria-label={t.signature.previous}>
          <Arrow direction="left" />
        </button>
        <span className="count">
          {number(index + 1)} <span>/</span> {number(total)}
        </span>
        <button onClick={() => step(1)} aria-label={t.signature.next}>
          <Arrow direction="right" />
        </button>
      </div>
      <figcaption>
        {t.signature.imageNote}
        <br />
        {t.ui.concept} · {t.ui.difference}
      </figcaption>
    </figure>
  )
}
