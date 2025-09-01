"use client"

import type React from "react"

import { useState } from "react"
import Link from "next/link"
import { useTranslation } from "react-i18next"
import { getSupabaseBrowser } from "@/lib/supabase/browser"

export default function SignupPage() {
  const { t } = useTranslation()
  const supabase = getSupabaseBrowser()
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [confirm, setConfirm] = useState("")
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (password !== confirm) {
      setError(t("auth.passwordsMismatch") || "Passwords do not match")
      return
    }
    setLoading(true)
    setError(null)
    setMessage(null)
    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        emailRedirectTo: process.env.NEXT_PUBLIC_DEV_SUPABASE_REDIRECT_URL || window.location.origin,
      },
    })
    setLoading(false)
    if (error) setError(error.message)
    else setMessage(t("auth.checkEmail") || "Check your email to confirm your account.")
  }

  return (
    <main className="mx-auto max-w-md px-4 py-10">
      <h1 className="text-balance text-2xl font-semibold">{t("auth.signupTitle") || "Create account"}</h1>
      <p className="mt-1 text-sm text-muted-foreground">{t("auth.signupSubtitle") || "Start using AGRI VISION."}</p>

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
            autoComplete="new-password"
          />
        </div>
        <div>
          <label htmlFor="confirm" className="block text-sm font-medium">
            {t("auth.confirmPassword") || "Confirm Password"}
          </label>
          <input
            id="confirm"
            type="password"
            required
            className="mt-1 w-full rounded border px-3 py-2"
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
            autoComplete="new-password"
          />
        </div>

        {error && <div className="rounded border border-red-300 bg-red-50 px-3 py-2 text-sm text-red-700">{error}</div>}
        {message && (
          <div className="rounded border border-green-300 bg-green-50 px-3 py-2 text-sm text-green-700">{message}</div>
        )}

        <button
          disabled={loading}
          className="w-full rounded bg-green-700 px-4 py-2 text-white hover:bg-green-800 disabled:opacity-60"
        >
          {loading ? t("auth.creating") || "Creating..." : t("auth.createAccount") || "Create account"}
        </button>
      </form>

      <p className="mt-4 text-sm">
        {t("auth.haveAccount") || "Already have an account?"}{" "}
        <Link className="underline" href="/login">
          {t("auth.signIn") || "Sign in"}
        </Link>
      </p>
    </main>
  )
}
