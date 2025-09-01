"use client"

import { useEffect, useMemo, useState } from "react"
import { useTranslation } from "react-i18next"
import cropsData from "@/data/crops.json"
import { CropSuitabilityPanel } from "@/components/crops/crop-suitability-panel"
import { useGeolocation } from "@/hooks/use-geolocation"

type Crop = {
  name: string
  type: string
  durationDays: number
  waterNeed: "low" | "medium" | "high"
  notes: string
}

export default function CropLibraryPage() {
  const { t } = useTranslation()
  const { coords, status, request } = useGeolocation()
  const [center, setCenter] = useState<{ lat: number; lng: number } | null>(null)
  const [query, setQuery] = useState("")
  const [water, setWater] = useState<"all" | "low" | "medium" | "high">("all")

  useEffect(() => {
    try {
      const s = localStorage.getItem("coords")
      if (s) {
        const c = JSON.parse(s)
        if (typeof c?.lat === "number" && typeof c?.lng === "number") setCenter({ lat: c.lat, lng: c.lng })
      }
    } catch {}
  }, [])

  useEffect(() => {
    if (coords) {
      localStorage.setItem("coords", JSON.stringify(coords))
      setCenter(coords)
    }
  }, [coords])

  const crops = cropsData as Crop[]
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return crops.filter((c) => {
      const matchesText =
        !q || c.name.toLowerCase().includes(q) || c.type.toLowerCase().includes(q) || c.notes.toLowerCase().includes(q)
      const matchesWater = water === "all" ? true : c.waterNeed === water
      return matchesText && matchesWater
    })
  }, [crops, query, water])

  return (
    <main className="mx-auto max-w-6xl px-4 py-8">
      <h1 className="text-2xl font-semibold text-gray-900">{t("crops.library", { defaultValue: "Crop Library" })}</h1>
      <p className="mt-2 text-sm text-gray-600">
        {t("crops.libraryDesc", {
          defaultValue: "Reference knowledge base for crops and best practices.",
        })}
      </p>

      {!center && (
        <div className="mt-4 rounded border p-4 flex items-center justify-between gap-3">
          <div className="text-sm text-gray-700">
            {t("location.request", {
              defaultValue: "Allow location to personalize crop suitability for your area.",
            })}
          </div>
          <button
            onClick={request}
            className="rounded bg-emerald-600 px-3 py-1.5 text-sm text-white hover:bg-emerald-700 disabled:opacity-60"
            disabled={status === "getting"}
          >
            {status === "getting"
              ? t("location.requesting", { defaultValue: "Requesting..." })
              : t("location.useMyLocation", { defaultValue: "Use my location" })}
          </button>
        </div>
      )}

      <div className="mt-6 grid gap-6 md:grid-cols-3">
        <section className="md:col-span-2">
          <div className="flex items-end gap-3">
            <div className="flex-1">
              <label className="block text-sm text-gray-700">{t("common.search", { defaultValue: "Search" })}</label>
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={t("crops.searchPlaceholder", { defaultValue: "Search by crop, type, or note..." })}
                className="mt-1 w-full rounded border px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-sm text-gray-700">
                {t("crops.waterNeed", { defaultValue: "Water need" })}
              </label>
              <select
                value={water}
                onChange={(e) => setWater(e.target.value as any)}
                className="mt-1 rounded border px-3 py-2 text-sm"
              >
                <option value="all">{t("common.all", { defaultValue: "All" })}</option>
                <option value="low">{t("common.low", { defaultValue: "Low" })}</option>
                <option value="medium">{t("common.medium", { defaultValue: "Medium" })}</option>
                <option value="high">{t("common.high", { defaultValue: "High" })}</option>
              </select>
            </div>
          </div>

          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            {filtered.map((c) => (
              <article key={c.name} className="rounded border p-4">
                <h3 className="text-base font-semibold">{c.name}</h3>
                <p className="mt-1 text-xs text-muted-foreground">
                  {t("crops.type", { defaultValue: "Type" })}: {c.type} •{" "}
                  {t("crops.duration", { defaultValue: "Duration" })}: {c.durationDays}{" "}
                  {t("crops.days", { defaultValue: "days" })}
                </p>
                <p className="mt-2 text-sm">{c.notes}</p>
                <div className="mt-2">
                  <span className="inline-block rounded border px-2 py-1 text-xs capitalize">
                    {t("crops.water", { defaultValue: "Water" })}: {c.waterNeed}
                  </span>
                </div>
              </article>
            ))}
            {filtered.length === 0 && (
              <div className="rounded border p-4 text-sm text-muted-foreground">
                {t("crops.noResults", { defaultValue: "No crops match your filters." })}
              </div>
            )}
          </div>
        </section>

        <aside className="md:col-span-1">
          <CropSuitabilityPanel center={center} />
        </aside>
      </div>
    </main>
  )
}
