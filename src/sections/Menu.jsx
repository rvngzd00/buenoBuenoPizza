import { useImageGroup } from '../hooks/useImageGroup'
import { useState, useSyncExternalStore } from 'react'
import { useLocale } from '../app/LocaleProvider'
import { DishPhoto } from '../components/DishPhoto'
import { categories } from '../data/localRepository'
import { price } from '../data/format'
import { Icon } from '../components/Icon'

const dishes = categories.flatMap((c) => c.items)
const normalize = (text) => text.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').trim()
const includesIngredient = (dish, value) =>
  dish.ingredients.en.some((name) => normalize(name) === normalize(value))
const matches = (item, query) =>
  [item.name, ...item.ingredients.en, ...item.ingredients.lv, ...item.ingredients.ru].some((s) =>
    normalize(s).includes(normalize(query)),
  )

const wide = window.matchMedia('(min-width: 900px) and (min-height: 700px)')
function subscribe(callback) {
  wide.addEventListener('change', callback)
  return () => wide.removeEventListener('change', callback)
}

function IngredientIndex({ item, select, current }) {
  const { locale, t } = useLocale()
  return (
    <div className="index">
      <div className="index-title">
        <img
          key={item.id}
          src={item.preview}
          alt=""
          width="90"
          height="90"
          loading="lazy"
          onError={(e) => (e.currentTarget.hidden = true)}
        />
        <div>
          <p className="label">{t.ui.explore}</p>
          <h3>{item.name}</h3>
        </div>
      </div>
      <div className="ingredients-list">
        {item.ingredients[locale].map((name, i) => {
          const canonical = item.ingredients.en[i]
          const count = dishes.filter((dish) => includesIngredient(dish, canonical)).length
          return (
            <button
              key={canonical}
              onClick={() => select(canonical)}
              aria-pressed={!!current && normalize(current) === normalize(canonical)}
            >
              {name} <span title={t.ui.matches}>({count})</span>
            </button>
          )
        })}
      </div>
      <small>{t.ui.concept}</small>
    </div>
  )
}

export function Menu({ featured }) {
  const { locale, t } = useLocale()
  const [section, ready] = useImageGroup('380px')
  const sidebar = useSyncExternalStore(subscribe, () => wide.matches)
  const [filter, setFilter] = useState('all')
  const [saved, setSaved] = useState([])
  const [query, setQuery] = useState('')
  const [ingredient, setIngredient] = useState('')
  const [selected, setSelected] = useState(null)
  const [expanded, setExpanded] = useState(null)
  const visible = categories
    .map((cat) => ({
      ...cat,
      items: cat.items.filter(
        (item) =>
          (filter === 'saved' ? saved.includes(item.id) : filter === 'all' || filter === cat.id) &&
          matches(item, query) &&
          (!ingredient || includesIngredient(item, ingredient)),
      ),
    }))
    .filter((c) => c.items.length)
  const results = visible.flatMap((c) => c.items)
  const active = results.find((i) => i.id === (selected ?? featured.id)) ?? results[0]
  function reset(category = 'all') {
    setQuery('')
    setIngredient('')
    setFilter(category)
    setExpanded(null)
  }
  function selectIngredient(value) {
    reset()
    if (normalize(value) !== normalize(ingredient)) setIngredient(value)
    document.getElementById('menu').focus({ preventScroll: true })
    document.getElementById('menu').scrollIntoView()
  }
  function toggleSaved(id) {
    setSaved((prev) => (prev.includes(id) ? prev.filter((key) => key !== id) : [...prev, id]))
  }
  const match =
    ingredient &&
    results[0]?.ingredients[locale][
      results[0].ingredients.en.findIndex((s) => normalize(s) === normalize(ingredient))
    ]
  const index = sidebar && active && (
    <IngredientIndex item={active} select={selectIngredient} current={ingredient} />
  )
  return (
    <section ref={section} id="menu" className="menu" aria-labelledby="menu-title" tabIndex="-1">
      <div className="wrap section">
        <div className="menu-head">
          <h2 id="menu-title">{t.nav.menu}</h2>
          <div role="group" className="filters" aria-label={t.ui.categories}>
            {['all', ...categories.map((c) => c.id), 'saved'].map((id) => (
              <button key={id} aria-pressed={id === filter} onClick={() => reset(id)}>
                {id === 'saved' ? (
                  <>
                    <Icon name="heart" />
                    {t.ui.saved} ({saved.length})
                  </>
                ) : (
                  t.menu[id]
                )}
              </button>
            ))}
          </div>
        </div>
        <p className="menu-note">
          {t.menu.notice} {t.menu.allergens} {t.ui.illustrations}
        </p>
        <div className="folio" data-sidebar={sidebar}>
          <div className="tools">
            <div className="find">
              <Icon name="search" />
              <input
                type="search"
                aria-label={t.ui.search}
                placeholder={t.ui.search}
                value={query}
                onChange={(e) => {
                  setIngredient('')
                  setQuery(e.target.value)
                  setExpanded(null)
                }}
              />
            </div>
            {match && (
              <button className="match" onClick={() => reset()}>
                {match} · {t.ui.clear} ×
              </button>
            )}
            <div className="desktop-index" id="ingredient-index">
              {index}
            </div>
          </div>
          <div className="results">
            <span className="sr" role="status">
              {t.ui.filterCount} · {results.length}
            </span>
            {!results.length && (
              <div className="empty">
                <p>{filter === 'saved' && !saved.length ? t.ui.emptySaved : t.ui.empty}</p>
                <button onClick={() => reset()}>{t.menu.all}</button>
              </div>
            )}
            {visible.map((cat) => (
              <div className="category" key={cat.id}>
                <h3 className="label">{cat[locale]}</h3>
                <ul>
                  {cat.items.map((item) => {
                    const open = expanded === item.id
                    const chosen = saved.includes(item.id)
                    const id = 'recipe-' + item.id
                    return (
                      <li key={item.id} data-id={item.id} data-active={active?.id === item.id}>
                        <div className="row">
                          {ready ? (
                            <DishPhoto item={item} />
                          ) : (
                            <span aria-hidden="true" className="thumbnail" />
                          )}
                          <div className="recipe">
                            <h4 className="dish">
                              <button
                                className="dish-name"
                                onFocus={() => setSelected(item.id)}
                                onClick={(event) => {
                                  setSelected(item.id)
                                  if (sidebar && event.detail === 0) {
                                    document.querySelector('#ingredient-index button')?.focus()
                                  }
                                  if (!sidebar) setExpanded(open ? null : item.id)
                                }}
                                aria-label={item.name + ' · ' + t.ui.explore}
                                aria-expanded={sidebar ? undefined : open}
                                aria-pressed={sidebar ? active?.id === item.id : undefined}
                                aria-controls={sidebar ? 'ingredient-index' : id}
                              >
                                <span>{item.name}</span>
                                {!sidebar && <i aria-hidden="true">{open ? '−' : '+'}</i>}
                              </button>
                              <span>{price(item, locale, t.ui.confirm)}</span>
                            </h4>
                            <p className="ingredients">
                              {item.ingredients[locale].map((name, i) => (
                                <span key={name}>
                                  {i > 0 ? ', ' : ''}
                                  {match &&
                                  normalize(item.ingredients.en[i]) === normalize(ingredient) ? (
                                    <mark>{name}</mark>
                                  ) : (
                                    name
                                  )}
                                </span>
                              ))}
                            </p>
                          </div>
                          <button
                            className="save"
                            aria-pressed={chosen}
                            aria-label={t.ui.save + ' ' + item.name}
                            onClick={() => toggleSaved(item.id)}
                          >
                            <Icon name="heart" />
                          </button>
                        </div>
                        <div id={id} className="inline-index" hidden={sidebar || !open}>
                          {!sidebar && open && (
                            <IngredientIndex
                              item={item}
                              select={selectIngredient}
                              current={ingredient}
                            />
                          )}
                        </div>
                      </li>
                    )
                  })}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
