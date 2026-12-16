import menu from '../../Buono_Buono_Development_Pack/data/menu.json'
import products from '../../Buono_Buono_Development_Pack/data/products.json'
import lv from '../../Buono_Buono_Development_Pack/data/localization-lv.json'
import en from '../../Buono_Buono_Development_Pack/data/localization-en.json'
import { ru, ruIngredients } from './russian'
import { extra } from './extra'

const webps = import.meta.glob('../assets/{products,dishes}/*.webp', {
  eager: true,
  import: 'default',
})
const previews = import.meta.glob('../assets/table/*.webp', { eager: true, import: 'default' })
export const contact = __CONTACT__
export const copy = {
  lv: { ...lv, ui: extra.lv },
  en: { ...en, ui: extra.en },
  ru: { ...ru, ui: extra.ru },
}

const items = menu.items.map((item) => {
  const original = products.assets[item.id]
  const src = original?.src ?? 'assets/dishes/' + item.id + '.webp'
  return {
    ...item,
    ingredients: { ...item.ingredients, ru: ruIngredients[item.id] },
    preview: previews['../assets/table/' + item.id + '.webp'],
    image: {
      src: webps['../' + src],
      width: original?.width ?? 600,
      height: original?.height ?? 600,
    },
  }
})
export const categories = menu.categories.map((category) => ({
  ...category,
  ru: ru.menu[category.id],
  items: items.filter((item) => item.category === category.id),
}))
export const features = products.featuredOrder.map((id) => items.find((item) => item.id === id))
export const pastas = categories.find((c) => c.id === 'pasta').items
