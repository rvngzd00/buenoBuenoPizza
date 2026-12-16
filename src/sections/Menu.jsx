import { useState } from 'react'
import { useLocale } from '../app/LocaleProvider'
import { categories } from '../data/localRepository'
import { price } from '../data/format'

export function Menu() {
  const { locale, t } = useLocale()
  const [filter, setFilter] = useState('all')
  const visible = categories.filter((c) => filter === 'all' || c.id === filter)
  return (
    <section id="menu" className="menu" aria-labelledby="menu-title" tabIndex="-1">
      <div className="wrap section">
        <div className="menu-head">
          <div>
            <p className="label">
              {t.nav.menu} · {t.ui.selection}
            </p>
            <h2 id="menu-title">{t.menu.heading}</h2>
          </div>
          <div role="group" className="filters" aria-label={t.ui.categories}>
            {['all', ...categories.map((c) => c.id)].map((id) => (
              <button key={id} aria-pressed={id === filter} onClick={() => setFilter(id)}>
                {t.menu[id]}
              </button>
            ))}
          </div>
        </div>
        <p className="menu-note">
          {t.menu.notice} {t.menu.allergens}
        </p>
        <span className="sr" role="status">
          {t.ui.filterCount} · {visible.flatMap((c) => c.items).length}
        </span>
        {visible.map((cat) => (
          <div className="category" key={cat.id}>
            <h3 className="label">{cat[locale]}</h3>
            <ul>
              {cat.items.map((item) => (
                <li key={item.id} data-id={item.id}>
                  <h4 className="dish">
                    <span>{item.name}</span>
                    <span>{price(item, locale, t.ui.confirm)}</span>
                  </h4>
                  <p className="ingredients">{item.ingredients[locale].join(', ')}</p>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  )
}
