import restaurant from '../content/restaurant.json' with { type: 'json' }
import menu from '../content/menu.json' with { type: 'json' }
import products from '../content/products.json' with { type: 'json' }
import lv from '../content/localization-lv.json' with { type: 'json' }
import en from '../content/localization-en.json' with { type: 'json' }

export const snapshot = { restaurant, menu, products, lv, en }

// Only project guest-facing fields into the app. Research never enters the bundle.
const { name, phone, phoneDisplay, directions, address, instagram, facebook, hours } = restaurant
export const contact = {
  name,
  phone,
  phoneDisplay,
  directions,
  instagram,
  facebook,
  address: address.split(', ').slice(0, 3).join(', '),
  days: ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'].map((day) => hours[day]),
}
