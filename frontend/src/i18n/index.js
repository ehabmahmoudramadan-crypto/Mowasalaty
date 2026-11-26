import { createContext, createElement, useContext, useEffect, useState } from 'react'
import en from './en.json'
import ar from './ar.json'

const dict = { en, ar }
const Ctx = createContext(null)

const get = (obj, path) => path.split('.').reduce((o, k) => (o ? o[k] : undefined), obj)

export function I18nProvider({ children }) {
  const [lang, setLang] = useState(() => localStorage.getItem('mw_lang') || 'en')

  useEffect(() => {
    document.documentElement.lang = lang
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr'
    localStorage.setItem('mw_lang', lang)
  }, [lang])

  const t = (key) => get(dict[lang], key) ?? get(dict.en, key) ?? key
  return createElement(Ctx.Provider, { value: { lang, setLang, t, isRtl: lang === 'ar' } }, children)
}

export const useI18n = () => useContext(Ctx)
