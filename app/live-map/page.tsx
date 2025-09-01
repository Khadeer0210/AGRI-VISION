"use client"

import { useEffect, useState } from "react"
import BasicMap from "@/components/map/basic-map"
import { useGeolocation } from "@/hooks/use-geolocation"
import { WeatherSummary } from "@/components/weather/weather-summary"
import { WeatherLayerToggle } from "@/components/map/weather-layer-toggle"

type Coords = { lat: number; lng: number }

export default function LiveMapPage() {
  const { coords, status, request } = useGeolocation()
  const [center, setCenter] = useState<Coords | null>(null)

  // Load from localStorage so BasicMap and WeatherSummary stay in sync
  useEffect(() => {
    try {
      const s = localStorage.getItem("coords")
      if (s) {
        const c = JSON.parse(s)
        if (typeof c?.lat === "number" && typeof c?.lng === "number") setCenter({ lat: c.lat, lng: c.lng })
      }
    } catch {}
  }, [])

  // When user grants permission via this page, persist and update center
  useEffect(() => {
    if (coords) {
      localStorage.setItem("coords", JSON.stringify(coords))
      setCenter(coords)
    }
  }, [coords])

  return (
    <main className="mx-auto max-w-6xl px-4 py-8">
      <h1 className="text-2xl font-semibold text-gray-900">Live Weather Map</h1>
      <p className="mt-2 text-sm text-gray-600">Real-time layers (clouds/precipitation) from OWM/NASA GPM.</p>

      {/* Request geolocation if missing */}
      {!center && (
        <div className="mt-4 rounded border p-4 flex items-center justify-between gap-3">
          <div className="text-sm text-gray-700">
            We need your location to center the live map and fetch the local forecast.
          </div>
          <button
            onClick={request}
            className="rounded bg-emerald-600 px-3 py-1.5 text-sm text-white hover:bg-emerald-700 disabled:opacity-60"
            disabled={status === "getting"}
          >
            {status === "getting" ? "Requesting..." : "Use my location"}
          </button>
        </div>
      )}

      <div className="mt-4 grid gap-6 md:grid-cols-3">
        <div className="md:col-span-2 space-y-3">
          {/* Overlay toggles (stubs) */}
          <div className="flex">
            <WeatherLayerToggle
              onToggle={(layer, enabled) => {
                console.log("[v0] layer toggle:", layer, enabled)
              }}
            />
          </div>
          <BasicMap />
        </div>

        <aside className="md:col-span-1">
          {center ? (
            <WeatherSummary lat={center.lat} lon={center.lng} />
          ) : (
            <div className="rounded border p-4 text-sm text-gray-600">Awaiting location to load forecast…</div>
          )}
        </aside>
      </div>
    </main>
  )
}
