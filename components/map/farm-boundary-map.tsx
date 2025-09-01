"use client"

import { useEffect, useMemo, useState } from "react"
import "leaflet/dist/leaflet.css"
import { MapContainer, TileLayer, Polygon, Polyline, Marker, useMapEvents } from "react-leaflet"

type LatLng = { lat: number; lng: number }

function useInitialCenter(): LatLng {
  const fallback = { lat: 20.5937, lng: 78.9629 } // India center
  if (typeof window === "undefined") return fallback
  try {
    const s = localStorage.getItem("coords")
    if (!s) return fallback
    const c = JSON.parse(s)
    if (typeof c?.lat === "number" && typeof c?.lng === "number") return { lat: c.lat, lng: c.lng }
  } catch {}
  return fallback
}

function ClickCapture({
  onClickPoint,
}: {
  onClickPoint: (pt: LatLng) => void
}) {
  useMapEvents({
    click(e) {
      onClickPoint({ lat: e.latlng.lat, lng: e.latlng.lng })
    },
  })
  return null
}

const FarmBoundaryMap = () => {
  const center = useInitialCenter()
  const [points, setPoints] = useState<LatLng[]>([])
  const [saved, setSaved] = useState<LatLng[] | null>(null)

  // Load saved boundary on mount (localStorage + API if signed in)
  useEffect(() => {
    if (typeof window === "undefined") return
    try {
      const savedJson = localStorage.getItem("farm_boundary")
      if (savedJson) {
        const arr = JSON.parse(savedJson)
        if (Array.isArray(arr) && arr.every((p: any) => typeof p?.lat === "number" && typeof p?.lng === "number")) {
          setSaved(arr)
        }
      }
    } catch {}
    ;(async () => {
      try {
        const res = await fetch("/api/farm-boundary", { method: "GET" })
        if (res.ok) {
          const data = await res.json()
          const coords = data?.boundary?.coordinates
          if (
            Array.isArray(coords) &&
            coords.every((p: any) => typeof p?.lat === "number" && typeof p?.lng === "number")
          ) {
            setSaved(coords)
            localStorage.setItem("farm_boundary", JSON.stringify(coords))
          }
        }
      } catch {
        // ignore, offline/unauthenticated
      }
    })()
  }, [])

  const isPolygon = points.length >= 3
  const handlers = useMemo(
    () => ({
      onClickPoint: (pt: LatLng) => setPoints((prev) => [...prev, pt]),
      undo: () => setPoints((prev) => prev.slice(0, -1)),
      clear: () => setPoints([]),
      save: () => {
        if (typeof window === "undefined") return
        const boundary = isPolygon ? points : (saved ?? [])
        if (boundary.length >= 3) {
          localStorage.setItem("farm_boundary", JSON.stringify(boundary))
          setSaved(boundary)
          alert("Boundary saved locally")
        } else {
          alert("Add at least 3 points to form a boundary")
        }
      },
      saveCurrent: () => {
        if (typeof window === "undefined") return
        if (points.length < 3) {
          alert("Add at least 3 points to form a boundary")
          return
        }
        ;(async () => {
          try {
            const res = await fetch("/api/farm-boundary", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ coordinates: points }),
            })
            if (res.ok) {
              const data = await res.json()
              const coords = data?.boundary?.coordinates ?? points
              setSaved(coords)
              localStorage.setItem("farm_boundary", JSON.stringify(coords))
              alert("Boundary saved to your account")
              return
            }
            // fallback to local save if unauthorized or other error
            localStorage.setItem("farm_boundary", JSON.stringify(points))
            setSaved(points)
            alert("Boundary saved locally (sign in to sync)")
          } catch {
            localStorage.setItem("farm_boundary", JSON.stringify(points))
            setSaved(points)
            alert("Boundary saved locally (offline)")
          }
        })()
      },
    }),
    [points, saved, isPolygon],
  )

  return (
    <div className="w-full">
      <div className="mb-3 flex flex-wrap items-center gap-2">
        <button
          onClick={handlers.undo}
          className="rounded border px-3 py-1.5 text-sm disabled:opacity-50"
          disabled={points.length === 0}
        >
          Undo
        </button>
        <button onClick={handlers.clear} className="rounded border px-3 py-1.5 text-sm">
          Clear
        </button>
        <button
          onClick={handlers.saveCurrent}
          className="rounded bg-emerald-600 px-3 py-1.5 text-sm text-white hover:bg-emerald-700"
        >
          Save Boundary
        </button>
        <span className="text-sm text-muted-foreground">Click on the map to add points. Min 3 points.</span>
      </div>

      <MapContainer
        center={[center.lat, center.lng]}
        zoom={14}
        scrollWheelZoom
        className="h-[420px] w-full rounded border"
      >
        <TileLayer
          attribution={'&copy; <a href="https://www.openstreetmap.org/">OpenStreetMap</a>'}
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <ClickCapture onClickPoint={handlers.onClickPoint} />

        {/* Current drawing */}
        {points.length > 0 && (
          <>
            <Polyline positions={points.map((p) => [p.lat, p.lng])} pathOptions={{ color: "#10b981" }} />
            {isPolygon && (
              <Polygon positions={points.map((p) => [p.lat, p.lng])} pathOptions={{ color: "#047857", weight: 2 }} />
            )}
            <Marker position={[points[0].lat, points[0].lng]} />
          </>
        )}

        {/* Saved polygon */}
        {!points.length && saved && saved.length >= 3 && (
          <Polygon positions={saved.map((p) => [p.lat, p.lng])} pathOptions={{ color: "#2563eb" }} />
        )}
      </MapContainer>
    </div>
  )
}

export default FarmBoundaryMap
