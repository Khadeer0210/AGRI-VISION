"use client"

import { useEffect, useRef, useState } from "react"
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet"
import "leaflet/dist/leaflet.css"

type Coords = { lat: number; lng: number }

export default function BasicMap() {
  const [center, setCenter] = useState<Coords | null>(null)
  const mapRef = useRef(null)

  useEffect(() => {
    const stored = localStorage.getItem("coords")
    if (stored) {
      const c = JSON.parse(stored) as { lat: number; lng: number }
      setCenter({ lat: c.lat, lng: c.lng })
    }
  }, [])

  if (!center) {
    return <div className="rounded border p-4 text-sm text-gray-600">Waiting for location…</div>
  }

  return (
    <div className="overflow-hidden rounded border">
      <MapContainer
        center={[center.lat, center.lng]}
        zoom={12}
        scrollWheelZoom
        style={{ height: 420, width: "100%" }}
        ref={mapRef}
      >
        <TileLayer
          attribution="&copy; OpenStreetMap contributors"
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <Marker position={[center.lat, center.lng]}>
          <Popup>Your location</Popup>
        </Marker>
        {/* TODO: Add Leaflet Draw for farm boundary polygons */}
      </MapContainer>
    </div>
  )
}
