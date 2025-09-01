"use client"

import type React from "react"
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react"
import en from "../../locales/en.json"
import hi from "../../locales/hi.json"
import ta from "../../locales/ta.json"
import te from "../../locales/te.json"
import mr from "../../locales/mr.json"

type Locale = "en" | "hi" | "ta" | "te" | "mr"
type Dict = Record<string, string>

const resources: Record<Locale, Dict> = { en, hi, ta, te, mr }

type I18nContextType = {
  locale: Locale
  t: (key: string) => string
  setLocale: (l: Locale) => void
}

const I18nContext = createContext<I18nContextType | null>(null)

export function I18nProvider({ children }: { children: React.ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>("en")

  useEffect(() => {
    const saved = typeof window !== "undefined" ? (localStorage.getItem("locale") as Locale | null) : null
    if (saved && resources[saved]) setLocaleState(saved)
  }, [])

  const setLocale = useCallback((l: Locale) => {
    setLocaleState(l)
    if (typeof window !== "undefined") localStorage.setItem("locale", l)
  }, [])

  const t = useCallback(
    (key: string) => {
      return resources[locale]?.[key] ?? resources["en"][key] ?? key
    },
    [locale],
  )

  const value = useMemo(() => ({ locale, t, setLocale }), [locale, t, setLocale])

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>
}

export function useI18n() {
  const ctx = useContext(I18nContext)
  if (!ctx) throw new Error("useI18n must be used within I18nProvider")
  return ctx
}
