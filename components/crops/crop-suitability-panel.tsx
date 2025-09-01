"use client"

import useSWR from "swr"
import { useTranslation } from "react-i18next"

type Coords = { lat: number; lng: number }
const fetcher = (url: string) => fetch(url).then((r) => r.json())

export function CropSuitabilityPanel({ center }: { center: Coords | null }) {
  const { t } = useTranslation()
  const { data, error, isLoading } = useSWR(
    center ? `/api/crops/suitability?lat=${center.lat}&lon=${center.lng}` : null,
    fetcher,
    { revalidateOnFocus: false },
  )

  if (!center) {
    return (
      <div className="rounded border p-4 text-sm text-gray-600">
        {t("location.required", { defaultValue: "Location required to compute suitability." })}
      </div>
    )
  }
  if (isLoading) return <div className="rounded border p-4 text-sm">{t("loading", { defaultValue: "Loading..." })}</div>
  if (error || data?.error)
    return (
      <div className="rounded border p-4 text-sm text-red-600">
        {t("error", { defaultValue: "Failed to load suitability." })}
      </div>
    )

  const crops = data?.crops || []
  return (
    <div className="rounded border p-4 space-y-3">
      <h3 className="text-base font-semibold">
        {t("crops.suitabilityTitle", { defaultValue: "Crop Suitability (Stub)" })}
      </h3>
      <p className="text-xs text-muted-foreground">
        {t("crops.suitabilityNote", { defaultValue: "Heuristic ranking. Replace with ML Gradient Boosting model." })}
      </p>
      <div className="max-h-72 overflow-auto border rounded">
        <table className="w-full text-xs">
          <thead className="bg-muted">
            <tr>
              <th className="text-left p-2">{t("crops.crop", { defaultValue: "Crop" })}</th>
              <th className="text-left p-2">{t("crops.score", { defaultValue: "Score" })}</th>
              <th className="text-left p-2">{t("crops.yield", { defaultValue: "Yield (t/ha)" })}</th>
              <th className="text-left p-2">{t("crops.duration", { defaultValue: "Days" })}</th>
              <th className="text-left p-2">{t("crops.water", { defaultValue: "Water" })}</th>
            </tr>
          </thead>
          <tbody>
            {crops.map((c: any) => (
              <tr key={c.crop} className="odd:bg-background even:bg-muted/50">
                <td className="p-2">{c.crop}</td>
                <td className="p-2">{c.suitabilityScore}</td>
                <td className="p-2">{c.predictedYieldTPerHa}</td>
                <td className="p-2">{c.durationDays}</td>
                <td className="p-2 capitalize">{c.waterNeed}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
