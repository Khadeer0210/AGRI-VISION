"use client"

import { useTranslation } from "react-i18next"

const languages = [
  { code: "en", label: "English" },
  { code: "hi", label: "हिन्दी" },
  { code: "ta", label: "தமிழ்" },
  { code: "te", label: "తెలుగు" },
  { code: "mr", label: "मराठी" },
] as const

export function LanguageSwitcher() {
  const { i18n, t } = useTranslation()

  return (
    <div className="flex items-center gap-2">
      <span className="text-sm text-muted-foreground">{t("lang.label")}</span>
      <select
        className="border rounded-md px-2 py-1 text-sm bg-background"
        value={i18n.language}
        onChange={(e) => {
          const next = e.target.value
          i18n.changeLanguage(next)
          if (typeof window !== "undefined") localStorage.setItem("lang", next)
        }}
        aria-label={t("lang.label")}
      >
        {languages.map((l) => (
          <option key={l.code} value={l.code}>
            {l.label}
          </option>
        ))}
      </select>
    </div>
  )
}
