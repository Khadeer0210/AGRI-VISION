"use client"

import type React from "react"

import { useState } from "react"
import Link from "next/link"
import { useTranslation } from "react-i18next"
import { getSupabaseBrowser } from "@/lib/supabase/browser"

export default function LoginPage() {
  const { t } = useTranslation()
  const supabase = getSupabaseBrowser()
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError(null)
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    setLoading(false)
    if (error) {
      setError(error.message)
    } else {
      window.location.assign("/")
    }
  }

  return (
    <main className="mx-auto max-w-md px-4 py-10">
      <h1 className="text-balance text-2xl font-semibold">{t("auth.loginTitle") || "Login"}</h1>
      <p className="mt-1 text-sm text-muted-foreground">
        {t("auth.loginSubtitle") || "Access your AGRI VISION dashboard."}
      </p>

      <form onSubmit={onSubmit} className="mt-6 space-y-4">
        <div>
          <label htmlFor="email" className="block text-sm font-medium">
            {t("auth.email") || "Email"}
          </label>
          <input
            id="email"
            type="email"
            required
            className="mt-1 w-full rounded border px-3 py-2"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="email"
          />
        </div>
        <div>
          <label htmlFor="password" className="block text-sm font-medium">
            {t("auth.password") || "Password"}
          </label>
          <input
            id="password"
            type="password"
            required
            className="mt-1 w-full rounded border px-3 py-2"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="current-password"
          />
        </div>

        {error && <div className="rounded border border-red-300 bg-red-50 px-3 py-2 text-sm text-red-700">{error}</div>}

        <button
          disabled={loading}
          className="w-full rounded bg-green-700 px-4 py-2 text-white hover:bg-green-800 disabled:opacity-60"
        >
          {loading ? t("auth.signingIn") || "Signing in..." : t("auth.signIn") || "Sign In"}
        </button>
      </form>

      <p className="mt-4 text-sm">
        {t("auth.noAccount") || "No account?"}{" "}
        <Link className="underline" href="/signup">
          {t("auth.createAccount") || "Create one"}
        </Link>
      </p>
    </main>
  )
}
