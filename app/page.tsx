"use client"

import { useEffect, useState, useMemo } from "react"
import Link from "next/link"
import { useTranslation } from "react-i18next"
import useSWR from "swr"

type Suitability = { crop: string; score: number }
type CropLog = {
  id: string
  crop_name: string
  variety?: string
  start_date?: string
  end_date?: string
  fertilizers?: string
  budget?: number
}

const fetcher = (url: string) => fetch(url).then((r) => r.json())

export default function HomePage() {
  const { t } = useTranslation()
  const [status, setStatus] = useState<"idle" | "ok" | "error">("idle")
  const [suggestion, setSuggestion] = useState<Suitability | null>(null)

  useEffect(() => {
    const hasCoords = localStorage.getItem("coords")
    if (hasCoords) {
      setStatus("ok")
      return
    }
    if ("geolocation" in navigator) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const coords = { lat: pos.coords.latitude, lng: pos.coords.longitude, acc: pos.coords.accuracy }
          localStorage.setItem("coords", JSON.stringify(coords))
          setStatus("ok")
        },
        () => setStatus("error"),
        { enableHighAccuracy: true, timeout: 10000, maximumAge: 30000 },
      )
    } else {
      setStatus("error")
    }
  }, [])

  const { data: logs } = useSWR<CropLog[]>("/api/crop-logs?limit=1", fetcher)
  const latest = useMemo(() => (Array.isArray(logs) && logs.length > 0 ? logs[0] : null), [logs])

  const onSuggest = async () => {
    const stored = localStorage.getItem("coords")
    let lat = 20.5937
    let lng = 78.9629
    if (stored) {
      try {
        const c = JSON.parse(stored)
        lat = c.lat ?? lat
        lng = c.lng ?? lng
      } catch {}
    }
    const res = await fetch("/api/crops/suitability", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ lat, lng }),
    })
    if (!res.ok) return
    const data = (await res.json()) as { ranked: Suitability[] }
    setSuggestion(data?.ranked?.[0] ?? null)
  }

  return (
    <main className="mx-auto max-w-6xl px-4 py-8">
      <section className="mb-8">
        <h1 className="text-balance text-2xl font-semibold text-gray-900">{t("hero.title")}</h1>
        <p className="mt-2 max-w-prose text-gray-600">{t("hero.subtitle")}</p>
        {status === "idle" && (
          <div className="mt-4 rounded border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-800">
            {t("geolocate.request")}
          </div>
        )}
        {status === "ok" && (
          <div className="mt-4 rounded border border-green-300 bg-green-50 px-4 py-3 text-sm text-green-800">
            {t("geolocate.enabled")}
          </div>
        )}
        {status === "error" && (
          <div className="mt-4 rounded border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-800">
            {t("geolocate.error")}
          </div>
        )}
      </section>

      <section aria-labelledby="quick-insights">
        <h2 id="quick-insights" className="mb-3 text-lg font-medium text-gray-900">
          {t("home.quickInsights")}
        </h2>
        <div className="grid gap-4 md:grid-cols-3">
          <Link href="/my-farm" className="rounded border p-4 hover:border-green-600">
            <h3 className="text-sm font-medium text-gray-900">{t("home.soilHealth")}</h3>
            <p className="mt-1 text-sm text-gray-600">pH, N-P-K, soil type</p>
          </Link>
          <Link href="/weather" className="rounded border p-4 hover:border-green-600">
            <h3 className="text-sm font-medium text-gray-900">{t("home.forecast")}</h3>
            <p className="mt-1 text-sm text-gray-600">Trends and alerts</p>
          </Link>
          <Link href="/chat" className="rounded border p-4 hover:border-green-600">
            <h3 className="text-sm font-medium text-gray-900">{t("home.advisory")}</h3>
            <p className="mt-1 text-sm text-gray-600">{t("home.openAdvisory")}</p>
          </Link>
        </div>
      </section>

      <section className="mt-10" aria-labelledby="crop-advisor">
        <div className="flex items-center justify-between">
          <h2 id="crop-advisor" className="text-lg font-semibold text-gray-900">
            {t("home.cropAdvisor") || "Crop Advisor"}
          </h2>
          <button
            onClick={onSuggest}
            className="rounded-md bg-emerald-600 px-3 py-2 text-sm font-medium text-white hover:bg-emerald-700"
          >
            {t("home.suggestCrop") || "Suggest crop"}
          </button>
        </div>

        <div className="mt-4 grid gap-4 md:grid-cols-2">
          <div className="rounded border p-4">
            <h3 className="text-sm font-medium text-gray-900">{t("home.recommended") || "Recommended"}</h3>
            {suggestion ? (
              <p className="mt-2 text-sm text-gray-700">
                {suggestion.crop} — {t("home.suitabilityScore") || "Suitability score"}: {Math.round(suggestion.score)}
              </p>
            ) : (
              <p className="mt-2 text-sm text-gray-500">
                {t("home.pressSuggest") ||
                  "Press Suggest to get a crop recommendation based on your location and data."}
              </p>
            )}
          </div>

          <div className="rounded border p-4">
            <h3 className="text-sm font-medium text-gray-900">{t("home.presentCrop") || "Present crop"}</h3>
            {latest ? (
              <dl className="mt-2 grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
                <dt className="text-gray-500">{t("home.cropName") || "Crop"}</dt>
                <dd className="text-gray-800">
                  {latest.crop_name}
                  {latest.variety ? ` (${latest.variety})` : ""}
                </dd>
                <dt className="text-gray-500">{t("home.startDate") || "Start date"}</dt>
                <dd className="text-gray-800">
                  {latest.start_date ? new Date(latest.start_date).toLocaleDateString() : "-"}
                </dd>
                <dt className="text-gray-500">{t("home.endDate") || "Harvest date"}</dt>
                <dd className="text-gray-800">
                  {latest.end_date ? new Date(latest.end_date).toLocaleDateString() : "-"}
                </dd>
                <dt className="text-gray-500">{t("home.fertilizers") || "Fertilizers"}</dt>
                <dd className="text-gray-800">{latest.fertilizers || "-"}</dd>
                <dt className="text-gray-500">{t("home.budget") || "Budget"}</dt>
                <dd className="text-gray-800">
                  {typeof latest.budget === "number" ? `₹${latest.budget.toLocaleString()}` : "-"}
                </dd>
              </dl>
            ) : (
              <p className="mt-2 text-sm text-gray-500">
                {t("home.noCropLog") || "No crop log found. Add one in My Farm → Logs."}
              </p>
            )}
          </div>
        </div>
      </section>
    </main>
  )
}
