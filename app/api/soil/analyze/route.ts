import { type NextRequest, NextResponse } from "next/server"

type Input = { ph?: number; n?: number; p?: number; k?: number }

function analyzeSoil({ ph, n, p, k }: Input) {
  const notes: string[] = []
  const prescribe: string[] = []

  if (typeof ph === "number") {
    if (ph < 5.5) {
      notes.push("Acidic soil")
      prescribe.push("Apply 1–2 t/ha of agricultural lime. Re-test pH in 6–8 weeks.")
    } else if (ph > 7.8) {
      notes.push("Alkaline soil")
      prescribe.push("Incorporate elemental sulfur or organic matter to gradually reduce pH.")
    } else {
      notes.push("pH in acceptable range")
    }
  }

  const low = (v?: number) => typeof v === "number" && v < 1
  const med = (v?: number) => typeof v === "number" && v >= 1 && v < 2
  const high = (v?: number) => typeof v === "number" && v >= 2

  if (low(n)) {
    notes.push("Nitrogen deficient")
    prescribe.push("Apply 40–60 kg/ha N (e.g., Urea ~90–130 kg/ha) split across growth stages.")
  } else if (med(n)) {
    notes.push("Nitrogen moderate")
    prescribe.push("Top-dress 20–30 kg/ha N at tillering/vegetative stage.")
  }

  if (low(p)) {
    notes.push("Phosphorus deficient")
    prescribe.push("Apply 20–30 kg/ha P2O5 (e.g., DAP/MAP) at planting; band-apply for efficiency.")
  }

  if (low(k)) {
    notes.push("Potassium deficient")
    prescribe.push("Apply 30–40 kg/ha K2O (e.g., MOP). Consider split application in sandy soils.")
  }

  if (!prescribe.length)
    prescribe.push("Maintain balanced fertilization and add compost 2–5 t/ha to improve organic matter.")

  return {
    diagnosis: Array.from(new Set(notes)).join("; ") || "No major issues detected",
    prescription: Array.from(new Set(prescribe)),
  }
}

export async function POST(req: NextRequest) {
  try {
    const { ph, n, p, k } = (await req.json()) as Input
    const result = analyzeSoil({
      ph: typeof ph === "string" ? Number(ph) : ph,
      n: typeof n === "string" ? Number(n) : n,
      p: typeof p === "string" ? Number(p) : p,
      k: typeof k === "string" ? Number(k) : k,
    })
    return NextResponse.json(result)
  } catch (e) {
    console.error("[soil/analyze] error", e)
    return NextResponse.json({ error: "Invalid input" }, { status: 400 })
  }
}
