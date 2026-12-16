import { test } from 'node:test'
import assert from 'node:assert/strict'
import { snapshot } from '../scripts/snapshot.js'
import { parity, validate } from '../src/data/validate.js'
import { price } from '../src/data/format.js'
import { initialSelection, selection } from '../src/hooks/selection.js'
import sources from '../Buono_Buono_Development_Pack/research/sources.json' with { type: 'json' }
import verification from '../Buono_Buono_Development_Pack/data/data-verification.json' with { type: 'json' }

const check = (data) => validate(data, sources, verification.records)
test('actual snapshot passes', () => check(snapshot))
for (const [name, mutate] of Object.entries({
  duplicate: (s) => (s.menu.items[1].id = s.menu.items[0].id),
  source: (s) => (s.menu.items[2].sourceId = 'X'),
  price: (s) => (s.menu.items[0].priceCents = 1.5),
  image: (s) => (s.products.assets.burrata.src = 'unknown.webp'),
  feature: (s) => (s.products.featuredOrder[0] = 'missing'),
  locale: (s) => delete s.en.hero.body,
  hours: (s) => (s.restaurant.hours.tue = 'open'),
  ingredient: (s) => s.menu.items[0].ingredients.en.pop(),
}))
  test('rejects invalid ' + name, () => {
    const data = structuredClone(snapshot)
    mutate(data)
    assert.throws(() => check(data))
  })
test('locale shape cannot be replaced with empty strings', () =>
  assert.throws(() => parity({ a: 'yes' }, { a: '' })))
test('localized cents, integers and unknowns', () => {
  const euro = (priceCents) => ({ priceCents, currency: 'EUR' })
  assert.equal(price(euro(1150), 'lv').replace(/\s/g, ''), '11,50€')
  assert.equal(price(euro(1150), 'en'), '€11.50')
  assert.equal(price(euro(1600), 'en'), '€16')
  assert.equal(price(euro(null), 'lv', '?'), '?')
})
test('wrap, latest intent, failed commit and obsolete event', () => {
  const s = initialSelection(snapshot.products.featuredOrder)
  const a = selection(s, { type: 'step', direction: -1 })
  assert.equal(a.target, s.ids.at(-1))
  const b = selection(a, { type: 'step', direction: 1 })
  assert.equal(b.target, s.current)
  assert.equal(selection(b, { type: 'commit', request: a.request }), b)
  const c = selection(a, { type: 'commit', request: a.request, failed: true })
  assert.equal(c.failed, true)
  assert.equal(c.current, a.target)
  assert.equal(selection(c, { type: 'error', id: s.current }), c)
})
test('direct intent supersedes a pending step, unknown choices are ignored', () => {
  const state = initialSelection(snapshot.products.featuredOrder)
  const first = selection(state, { type: 'step', direction: 1 })
  const direct = selection(first, { type: 'select', id: 'caro-adriano' })
  assert.equal(selection(direct, { type: 'commit', request: first.request }), direct)
  assert.equal(selection(direct, { type: 'select', id: 'unknown' }), direct)
  assert.equal(
    selection(direct, { type: 'commit', request: direct.request }).current,
    'caro-adriano',
  )
})
test('Russian locale and every translated ingredient list match the source shape', async () => {
  const { ru, ruIngredients } = await import('../src/data/russian.js')
  const { extra } = await import('../src/data/extra.js')
  parity(snapshot.lv, ru)
  parity(extra.lv, extra.ru)
  for (const dish of snapshot.menu.items) parity(dish.ingredients.en, ruIngredients[dish.id])
})
