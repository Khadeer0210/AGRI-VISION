"use client"

import { useState } from "react"
import useSWR from "swr"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { useEffect } from "react"
import { Loader2 } from "lucide-react"

type Suitability = { crop: string; score: number }[]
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

export default function CropAdvisorSection() {
  const [coords, setCoords] = useState<{ lat: number; lon: number } | null>(null)
  const [suggesting, setSuggesting] = useState(false)
  const [suggestion, setSuggestion] = useState<{ crop?: string; score?: number } | null>(null)

  // geolocation
  useEffect(() => {
    if (!navigator?.geolocation) return
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setCoords({ lat: pos.coords.latitude, lon: pos.coords.longitude })
      },
      () => {
        setCoords(null)
      },
      { enableHighAccuracy: true, timeout: 8000 },
    )
  }, [])

  // latest crop log
  const { data: logs, isLoading: logsLoading } = useSWR<CropLog[]>("/api/crop-logs", fetcher)

  async function onSuggest() {
    if (!coords) {
      setSuggestion({ crop: "Please enable location", score: 0 })
      return
    }
    setSuggesting(true)
    try {
      const res = await fetch(`/api/crops/suitability?lat=${coords.lat}&lon=${coords.lon}`)
      const json = await res.json()
      const ranked: Suitability = json?.ranked || json || []
      setSuggestion(ranked?.[0] || { crop: "No data", score: 0 })
    } catch (e) {
      setSuggestion({ crop: "Unable to fetch suggestion", score: 0 })
    } finally {
      setSuggesting(false)
    }
  }

  const latest = (logs || [])
    .slice()
    .sort((a, b) => (b.start_date || "").localeCompare(a.start_date || ""))
    .at(0)

  return (
    <div className="grid gap-6 md:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle>Get Suggestion</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <p className="text-sm text-muted-foreground">
            Uses your location and recent weather to recommend a suitable crop.
          </p>
          <Button onClick={onSuggest} disabled={suggesting} className="brand-electric-bg hover:opacity-90">
            {suggesting ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Suggesting...
              </>
            ) : (
              "Suggest Crop"
            )}
          </Button>
          {suggestion?.crop && (
            <div className="rounded border p-3">
              <div className="text-sm">Recommended Crop</div>
              <div className="mt-1 text-lg font-semibold">{suggestion.crop}</div>
              {typeof suggestion.score === "number" && (
                <div className="text-xs text-muted-foreground">
                  Suitability score: {Math.round((suggestion.score || 0) * 100) / 100}
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Present Crop</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          {logsLoading && <div className="text-sm text-muted-foreground">Loading your crop log...</div>}
          {!logsLoading && !latest && (
            <div className="text-sm text-muted-foreground">No crop log yet. Add one in My Farm → Logs.</div>
          )}
          {!logsLoading && latest && (
            <div className="grid gap-2">
              <div>
                <span className="text-sm text-muted-foreground">Crop</span>
                <div className="font-medium">
                  {latest.crop_name}
                  {latest.variety ? ` · ${latest.variety}` : ""}
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2 text-sm">
                <div>
                  <div className="text-muted-foreground">Start Date</div>
                  <div className="font-medium">
                    {latest.start_date ? new Date(latest.start_date).toLocaleDateString() : "-"}
                  </div>
                </div>
                <div>
                  <div className="text-muted-foreground">Harvest Date</div>
                  <div className="font-medium">
                    {latest.end_date ? new Date(latest.end_date).toLocaleDateString() : "-"}
                  </div>
                </div>
              </div>
              <div>
                <div className="text-sm text-muted-foreground">Fertilizers Used</div>
                <div className="font-medium">{latest.fertilizers || "-"}</div>
              </div>
              <div>
                <div className="text-sm text-muted-foreground">Budget</div>
                <div className="font-medium">
                  ₹{typeof latest.budget === "number" ? latest.budget.toLocaleString() : "-"}
                </div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
