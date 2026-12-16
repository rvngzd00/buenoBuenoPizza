import menu from '../../Buono_Buono_Development_Pack/data/menu.json'
import products from '../../Buono_Buono_Development_Pack/data/products.json'
import lv from '../../Buono_Buono_Development_Pack/data/localization-lv.json'
import en from '../../Buono_Buono_Development_Pack/data/localization-en.json'
import { extra } from './extra'

const webps = import.meta.glob('../assets/products/*.webp', { eager: true, import: 'default' })
const previews = import.meta.glob('../assets/table/*.webp', { eager: true, import: 'default' })
export const contact = __CONTACT__
export const copy = { lv: { ...lv, ui: extra.lv }, en: { ...en, ui: extra.en } }
export const categories = menu.categories.map((category) => ({
  ...category,
  items: menu.items.filter((item) => item.category === category.id),
}))
export const features = products.featuredOrder.map((id) => {
  const { src, width, height } = products.assets[id]
  return {
    ...menu.items.find((item) => item.id === id),
    preview: previews['../assets/table/' + id + '.webp'],
    image: { src: webps['../' + src], width, height },
  }
})
