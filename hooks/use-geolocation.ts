"use client"

import { useEffect, useState } from "react"

export function useGeolocation() {
  const [coords, setCoords] = useState<{ lat: number; lng: number } | null>(null)
  const [status, setStatus] = useState<"idle" | "getting" | "success" | "error">("idle")

  const request = () => {
    if (!("geolocation" in navigator)) {
      setStatus("error")
      return
    }
    setStatus("getting")
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setCoords({ lat: pos.coords.latitude, lng: pos.coords.longitude })
        setStatus("success")
      },
      () => setStatus("error"),
      { enableHighAccuracy: true, maximumAge: 0, timeout: 15000 },
    )
  }

  useEffect(() => {
    // Auto-request on first mount could be intrusive; keep manual button for consent clarity.
  }, [])

  return { coords, status, request }
}
