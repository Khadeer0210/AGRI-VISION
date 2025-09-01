import { NextResponse } from "next/server"

type WeatherPoint = {
  date: string
  tMin: number | null
  tMax: number | null
  precip: number | null
}

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url)
    const lat = searchParams.get("lat")
    const lon = searchParams.get("lon")

    if (!lat || !lon) {
      return NextResponse.json({ error: "Missing lat/lon" }, { status: 400 })
    }

    const latitude = Number(lat)
    const longitude = Number(lon)

    // Fetch 7-day daily forecast from Open-Meteo (no API key)
    // Docs: https://open-meteo.com/en/docs
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&daily=temperature_2m_max,temperature_2m_min,precipitation_sum&timezone=auto`
    const resp = await fetch(url, { next: { revalidate: 600 } })
    if (!resp.ok) {
      return NextResponse.json({ error: "Weather provider error" }, { status: 502 })
    }
    const data = await resp.json()

    const days: WeatherPoint[] = (data?.daily?.time || []).map((date: string, idx: number) => ({
      date,
      tMin: data?.daily?.temperature_2m_min?.[idx] ?? null,
      tMax: data?.daily?.temperature_2m_max?.[idx] ?? null,
      precip: data?.daily?.precipitation_sum?.[idx] ?? null,
    }))

    // Simple heuristic risk flags (stub for ML model)
    const totalPrecip = days.reduce((s, d) => s + (d.precip ?? 0), 0)
    const maxTemp = Math.max(...days.map((d) => d.tMax ?? Number.NEGATIVE_INFINITY))
    const minTemp = Math.min(...days.map((d) => d.tMin ?? Number.POSITIVE_INFINITY))
    const droughtRisk = totalPrecip < 5 // mm over next 7 days
    const heavyRainRisk = days.some((d) => (d.precip ?? 0) >= 20)
    const heatwaveRisk = maxTemp >= 40
    const coldStressRisk = minTemp <= 5

    return NextResponse.json({
      location: { latitude, longitude },
      days,
      summary: {
        totalPrecip,
        maxTemp,
        minTemp,
      },
      risks: {
        droughtRisk,
        heavyRainRisk,
        heatwaveRisk,
        coldStressRisk,
      },
      note: "This is a heuristic forecast summary. Replace with ML Climatic Pattern Analyzer when backend is ready.",
    })
  } catch (err: any) {
    return NextResponse.json({ error: err?.message ?? "Unknown error" }, { status: 500 })
  }
}
