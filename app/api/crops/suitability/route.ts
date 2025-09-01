import { NextResponse } from "next/server"

type Suitability = {
  crop: string
  predictedYieldTPerHa: number
  suitabilityScore: number // 0-100
  notes: string
  durationDays: number
  waterNeed: "low" | "medium" | "high"
  profitabilityIndex: number // 0-100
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

    // Fetch simple 7-day climate context from Open-Meteo (keyless)
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&daily=temperature_2m_max,temperature_2m_min,precipitation_sum&timezone=auto`
    const resp = await fetch(url, { next: { revalidate: 600 } })
    if (!resp.ok) {
      return NextResponse.json({ error: "Weather provider error" }, { status: 502 })
    }
    const data = await resp.json()
    const days = (data?.daily?.time || []).map((_: string, i: number) => ({
      tMin: data?.daily?.temperature_2m_min?.[i] ?? null,
      tMax: data?.daily?.temperature_2m_max?.[i] ?? null,
      precip: data?.daily?.precipitation_sum?.[i] ?? 0,
    }))
    const totalPrecip = days.reduce((s: number, d: any) => s + (d.precip ?? 0), 0)
    const maxTemp = Math.max(...days.map((d: any) => d.tMax ?? Number.NEGATIVE_INFINITY))
    const minTemp = Math.min(...days.map((d: any) => d.tMin ?? Number.POSITIVE_INFINITY))

    // Heuristics (stub for ML Crop Suitability & Yield Predictor)
    const isDry = totalPrecip < 5
    const isWet = totalPrecip > 40
    const isHot = maxTemp >= 38
    const isCool = minTemp <= 12

    const base: Suitability[] = [
      {
        crop: "Rice",
        predictedYieldTPerHa: 3.8,
        suitabilityScore: 55,
        notes: "Water-intensive cereal",
        durationDays: 120,
        waterNeed: "high",
        profitabilityIndex: 60,
      },
      {
        crop: "Wheat",
        predictedYieldTPerHa: 3.2,
        suitabilityScore: 60,
        notes: "Cool-season cereal",
        durationDays: 110,
        waterNeed: "medium",
        profitabilityIndex: 65,
      },
      {
        crop: "Maize",
        predictedYieldTPerHa: 4.0,
        suitabilityScore: 62,
        notes: "Warm-season cereal",
        durationDays: 100,
        waterNeed: "medium",
        profitabilityIndex: 68,
      },
      {
        crop: "Millet",
        predictedYieldTPerHa: 1.8,
        suitabilityScore: 70,
        notes: "Drought-tolerant cereal",
        durationDays: 95,
        waterNeed: "low",
        profitabilityIndex: 58,
      },
      {
        crop: "Pulses",
        predictedYieldTPerHa: 1.2,
        suitabilityScore: 64,
        notes: "Legumes improve soil N",
        durationDays: 95,
        waterNeed: "low",
        profitabilityIndex: 62,
      },
    ]

    // Adjust scores based on simple climate flags
    const adjusted = base.map((c) => {
      let score = c.suitabilityScore
      let yieldAdj = c.predictedYieldTPerHa

      if (isDry) {
        if (c.waterNeed === "low") score += 10
        if (c.waterNeed === "high") score -= 12
        if (c.crop === "Millet" || c.crop === "Pulses") yieldAdj += 0.2
        if (c.crop === "Rice") yieldAdj -= 0.4
      }
      if (isWet) {
        if (c.waterNeed === "high") score += 8
        if (c.waterNeed === "low") score -= 5
        if (c.crop === "Rice") yieldAdj += 0.3
      }
      if (isHot) {
        if (c.crop === "Maize" || c.crop === "Millet") score += 6
        if (c.crop === "Wheat") score -= 6
      }
      if (isCool) {
        if (c.crop === "Wheat") score += 6
        if (c.crop === "Maize" || c.crop === "Millet") score -= 4
      }

      // Keep within bounds
      score = Math.max(0, Math.min(100, score))
      yieldAdj = Math.max(0, yieldAdj)

      return {
        ...c,
        suitabilityScore: score,
        predictedYieldTPerHa: Math.round(yieldAdj * 100) / 100,
      }
    })

    // Sort highest suitability first
    adjusted.sort((a, b) => b.suitabilityScore - a.suitabilityScore)

    return NextResponse.json({
      location: { latitude, longitude },
      model: "stub-heuristic",
      crops: adjusted,
      note: "Replace with ML Gradient Boosting model trained on historical crop success + soil/weather/NDVI.",
    })
  } catch (err: any) {
    return NextResponse.json({ error: err?.message ?? "Unknown error" }, { status: 500 })
  }
}
