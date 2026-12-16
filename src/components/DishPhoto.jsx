import { useLayoutEffect, useRef, useState } from 'react'
import { useLocale } from '../app/LocaleProvider'
import { price } from '../data/format'

export function DishPhoto({ item }) {
  const { locale, t } = useLocale()
  const dialog = useRef(null)
  const [open, setOpen] = useState(false)
  const [failed, setFailed] = useState(false)
  useLayoutEffect(() => {
    if (open) dialog.current.showModal()
  }, [open])
  const label = item.name + ' · ' + t.ui.concept
  return (
    <>
      <button
        className="thumbnail"
        aria-label={t.ui.enlarge + ' · ' + item.name}
        aria-haspopup="dialog"
        onClick={() => setOpen(true)}
      >
        <img
          src={item.preview}
          alt={label}
          width="128"
          height="128"
          loading="lazy"
          onError={(e) => (e.currentTarget.style.visibility = 'hidden')}
        />
      </button>
      <dialog
        className="dish-modal"
        ref={dialog}
        aria-label={label}
        onClose={() => setOpen(false)}
        onClick={(e) => {
          if (e.target === e.currentTarget) dialog.current.close()
        }}
      >
        {open && (
          <article>
            <button className="close-photo" onClick={() => dialog.current.close()}>
              {t.ui.close} ×
            </button>
            {failed ? (
              <p>{t.ui.fallback}</p>
            ) : (
              <img {...item.image} alt={label} onError={() => setFailed(true)} />
            )}
            <h3 className="dish">
              <span>{item.name}</span>
              <span>{price(item, locale, t.ui.confirm)}</span>
            </h3>
            <p className="ingredients">{item.ingredients[locale].join(', ')}</p>
            <p className="notice">{t.ui.conceptNote}</p>
          </article>
        )}
      </dialog>
    </>
  )
}
