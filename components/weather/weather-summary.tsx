"use client"

import useSWR from "swr"
import { useTranslation } from "react-i18next"

type Props = { lat: number; lon: number }

const fetcher = (url: string) => fetch(url).then((r) => r.json())

export function WeatherSummary({ lat, lon }: Props) {
  const { t } = useTranslation()
  const { data, error, isLoading } = useSWR(`/api/weather/summary?lat=${lat}&lon=${lon}`, fetcher, {
    revalidateOnFocus: false,
  })

  if (isLoading) return <div className="text-sm">{t("loading", { defaultValue: "Loading..." })}</div>
  if (error || data?.error)
    return <div className="text-sm text-red-600">{t("error", { defaultValue: "Failed to load weather." })}</div>

  const risks = data?.risks || {}
  const days = data?.days || []

  return (
    <div className="rounded-md border p-4 space-y-3">
      <h3 className="text-base font-semibold">
        {t("weather.forecastTitle", { defaultValue: "7-Day Forecast Summary" })}
      </h3>
      <ul className="text-sm grid grid-cols-1 gap-1">
        <li>
          {t("weather.totalPrecip", { defaultValue: "Total precipitation:" })} {data?.summary?.totalPrecip} mm
        </li>
        <li>
          {t("weather.maxTemp", { defaultValue: "Max temperature:" })} {data?.summary?.maxTemp}°C
        </li>
        <li>
          {t("weather.minTemp", { defaultValue: "Min temperature:" })} {data?.summary?.minTemp}°C
        </li>
      </ul>
      <div className="flex flex-col gap-1">
        <span className="text-sm font-medium">{t("weather.risks", { defaultValue: "Risks" })}</span>
        <div className="grid grid-cols-2 gap-2 text-xs">
          <Badge label={t("weather.droughtRisk", { defaultValue: "Drought" })} on={!!risks.droughtRisk} />
          <Badge label={t("weather.heavyRainRisk", { defaultValue: "Heavy Rain" })} on={!!risks.heavyRainRisk} />
          <Badge label={t("weather.heatwaveRisk", { defaultValue: "Heatwave" })} on={!!risks.heatwaveRisk} />
          <Badge label={t("weather.coldStressRisk", { defaultValue: "Cold Stress" })} on={!!risks.coldStressRisk} />
        </div>
      </div>
      <div className="space-y-1">
        <span className="text-sm font-medium">{t("weather.daily", { defaultValue: "Daily" })}</span>
        <div className="max-h-40 overflow-auto border rounded">
          <table className="w-full text-xs">
            <thead className="bg-muted">
              <tr>
                <th className="text-left p-2">Date</th>
                <th className="text-left p-2">Min</th>
                <th className="text-left p-2">Max</th>
                <th className="text-left p-2">Precip</th>
              </tr>
            </thead>
            <tbody>
              {days.map((d: any) => (
                <tr key={d.date} className="odd:bg-background even:bg-muted/50">
                  <td className="p-2">{d.date}</td>
                  <td className="p-2">{d.tMin ?? "-"}</td>
                  <td className="p-2">{d.tMax ?? "-"}</td>
                  <td className="p-2">{d.precip ?? 0} mm</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      <p className="text-[11px] text-muted-foreground">
        {t("weather.disclaimer", {
          defaultValue: "Heuristic forecast. Replace with ML-based Climatic Pattern Analyzer for production.",
        })}
      </p>
    </div>
  )
}

function Badge({ label, on }: { label: string; on: boolean }) {
  return (
    <span
      className={`px-2 py-1 rounded border ${on ? "bg-amber-100 text-amber-900 border-amber-300" : "bg-muted text-muted-foreground border-muted"}`}
    >
      {label}: {on ? "Yes" : "No"}
    </span>
  )
}
