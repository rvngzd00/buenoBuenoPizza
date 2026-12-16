import { createContext, useContext, useState } from 'react'
import { copy } from '../data/localRepository'

const Locale = createContext(null)
export const useLocale = () => useContext(Locale)

export function LocaleProvider({ children }) {
  const [locale, setLocale] = useState('lv')
  function choose(lang) {
    document.documentElement.lang = lang
    setLocale(lang)
  }
  return <Locale.Provider value={{ locale, choose, t: copy[locale] }}>{children}</Locale.Provider>
}
