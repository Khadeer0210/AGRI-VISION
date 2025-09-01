"use client"

import { useState } from "react"
import { cn } from "@/lib/utils"

type Props = {
  onToggle: (layer: "clouds" | "precip" | "temp", enabled: boolean) => void
}

export function WeatherLayerToggle({ onToggle }: Props) {
  const [clouds, setClouds] = useState(false)
  const [precip, setPrecip] = useState(false)
  const [temp, setTemp] = useState(false)

  return (
    <div className={cn("bg-background/80 backdrop-blur rounded-md border p-3 flex flex-col gap-2 w-56")}>
      <span className="text-sm font-medium">Overlay layers</span>
      <label className="flex items-center gap-2">
        <input
          type="checkbox"
          checked={clouds}
          onChange={(e) => {
            const v = e.target.checked
            setClouds(v)
            onToggle("clouds", v)
          }}
        />
        <span className="text-sm">Clouds (stub)</span>
      </label>
      <label className="flex items-center gap-2">
        <input
          type="checkbox"
          checked={precip}
          onChange={(e) => {
            const v = e.target.checked
            setPrecip(v)
            onToggle("precip", v)
          }}
        />
        <span className="text-sm">Precipitation (stub)</span>
      </label>
      <label className="flex items-center gap-2">
        <input
          type="checkbox"
          checked={temp}
          onChange={(e) => {
            const v = e.target.checked
            setTemp(v)
            onToggle("temp", v)
          }}
        />
        <span className="text-sm">Temperature (stub)</span>
      </label>
      <p className="text-xs text-muted-foreground">Connect to OpenWeatherMap/NASA GPM tiles next.</p>
    </div>
  )
}
