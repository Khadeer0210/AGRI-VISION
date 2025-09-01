import { NextResponse } from "next/server"
import { createServerClient } from "@/lib/supabase/server"

function toNumber(v: any) {
  const n = Number(v)
  return Number.isFinite(n) ? n : 0
}

export async function GET() {
  const supabase = createServerClient()
  const {
    data: { user },
    error: uerr,
  } = await supabase.auth.getUser()
  if (uerr || !user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const { data, error } = await supabase
    .from("crop_logs")
    .select("*")
    .eq("user_id", user.id)
    .order("planting_date", { ascending: false })

  if (error) return NextResponse.json({ error: error.message }, { status: 400 })

  const withTotals = (data || []).map((row) => {
    const total =
      toNumber(row.seed_cost) +
      toNumber(row.fertilizer_cost) +
      toNumber(row.pesticide_cost) +
      toNumber(row.labor_cost) +
      toNumber(row.irrigation_cost) +
      toNumber(row.other_cost)
    return { ...row, total_cost: total }
  })

  return NextResponse.json({ items: withTotals })
}

export async function POST(req: Request) {
  const body = await req.json()
  const supabase = createServerClient()
  const {
    data: { user },
    error: uerr,
  } = await supabase.auth.getUser()
  if (uerr || !user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const payload = {
    user_id: user.id,
    crop_name: String(body.crop_name || "").trim(),
    variety: body.variety ? String(body.variety) : null,
    planting_date: body.planting_date,
    expected_harvest_date: body.expected_harvest_date || null,
    seed_cost: toNumber(body.seed_cost),
    fertilizer_cost: toNumber(body.fertilizer_cost),
    pesticide_cost: toNumber(body.pesticide_cost),
    labor_cost: toNumber(body.labor_cost),
    irrigation_cost: toNumber(body.irrigation_cost),
    other_cost: toNumber(body.other_cost),
    notes: body.notes || null,
  }

  if (!payload.crop_name || !payload.planting_date) {
    return NextResponse.json({ error: "Missing crop_name or planting_date" }, { status: 400 })
  }

  const { data, error } = await supabase.from("crop_logs").insert(payload).select("*").single()
  if (error) return NextResponse.json({ error: error.message }, { status: 400 })

  const total =
    payload.seed_cost +
    payload.fertilizer_cost +
    payload.pesticide_cost +
    payload.labor_cost +
    payload.irrigation_cost +
    payload.other_cost

  return NextResponse.json({ item: { ...data, total_cost: total } }, { status: 201 })
}
