function check(value, context) {
  if (!value) throw new Error('Invalid snapshot — ' + context)
}
export function parity(a, b, key = 'locale') {
  if (typeof a === 'string') {
    check(typeof b === 'string' && a.trim() && b.trim(), key)
    return
  }
  check(
    a && b && Array.isArray(a) === Array.isArray(b) && Object.keys(a).length === Object.keys(b).length,
    key,
  )
  for (const k of Object.keys(a)) parity(a[k], b[k], key + '.' + k)
}
function unique(items, count, label) {
  check(
    items.length === count &&
      new Set(items).size === count &&
      items.every((id) => /^[a-z]+(-[a-z]+)*$/.test(id)),
    label,
  )
}
export function validate({ menu, products, restaurant, lv, en }, sources, records) {
  parity(lv, en)
  check(lv.days.length === 7, 'days')
  const ids = menu.items.map((item) => item.id)
  const categories = menu.categories.map((cat) => cat.id)
  const { featuredOrder, assets } = products
  unique(ids, 15, 'items')
  unique(categories, 2, 'categories')
  unique(featuredOrder, 4, 'features')
  check(Object.keys(assets).length === 4 && featuredOrder.every((id) => ids.includes(id)), 'asset IDs')
  const source = (id) => check(Object.hasOwn(sources, id), 'source ' + id)
  restaurant.sources.forEach(source)
  source(restaurant.rating.sourceId)
  for (const record of records) record.sources?.forEach(source)
  for (const cat of menu.categories) {
    parity(cat.lv, cat.en)
    check(
      menu.items.filter((i) => i.category === cat.id).length === { pizza: 8, pasta: 7 }[cat.id],
      cat.id,
    )
  }
  for (const i of menu.items) {
    check(
      i.name &&
        categories.includes(i.category) &&
        i.currency === menu.currency &&
        menu.currency === 'EUR',
      i.id,
    )
    check(
      i.priceCents === null || (Number.isInteger(i.priceCents) && i.priceCents >= 0),
      i.id + ' cents',
    )
    check(i.ingredients.lv.length > 0 && Array.isArray(i.ingredients.en), i.id + ' ingredients')
    parity(i.ingredients.lv, i.ingredients.en)
    check(i.allergens === null && i.dietaryTags.length === 0, 'unverified tags')
    source(i.sourceId)
    check(i.featured === featuredOrder.includes(i.id), 'feature ' + i.id)
    if (i.featured) {
      const file = assets[i.id]
      check(
        file?.src === i.conceptImage &&
          file.src === 'assets/products/' + i.id + '-concept.webp' &&
          file.kind === 'AI_CONCEPT_NOT_ACTUAL_PRODUCT' &&
          file.width === 600 &&
          file.height === 600,
        'image ' + i.id,
      )
    } else check(i.conceptImage === null, 'unexpected image')
  }
  check(
    restaurant.hours.tue === null &&
      restaurant.delivery.wolt === null &&
      restaurant.delivery.bolt === null &&
      restaurant.reservation.bookingEngine === null &&
      restaurant.email === null &&
      restaurant.website === null,
    'unverified channels',
  )
  check(
    /^\+371\d{8}$/.test(restaurant.phone) &&
      restaurant.phoneDisplay.replaceAll(' ', '') === restaurant.phone,
    'phone',
  )
  for (const link of ['directions', 'instagram', 'facebook'])
    check(new URL(restaurant[link]).protocol === 'https:', link)
}
