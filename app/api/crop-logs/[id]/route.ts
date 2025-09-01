import { NextResponse } from "next/server"
import { createServerClient } from "@/lib/supabase/server"

function toNumber(v: any) {
  const n = Number(v)
  return Number.isFinite(n) ? n : 0
}

export async function PATCH(_req: Request, { params }: { params: { id: string } }) {
  const id = params.id
  const supabase = createServerClient()
  const {
    data: { user },
    error: uerr,
  } = await supabase.auth.getUser()
  if (uerr || !user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const body = await _req.json()
  const updates: any = {}

  const keys = [
    "crop_name",
    "variety",
    "planting_date",
    "expected_harvest_date",
    "seed_cost",
    "fertilizer_cost",
    "pesticide_cost",
    "labor_cost",
    "irrigation_cost",
    "other_cost",
    "notes",
  ]

  for (const k of keys) {
    if (k in body) {
      updates[k] = [
        "seed_cost",
        "fertilizer_cost",
        "pesticide_cost",
        "labor_cost",
        "irrigation_cost",
        "other_cost",
      ].includes(k)
        ? toNumber(body[k])
        : body[k]
    }
  }

  const { data, error } = await supabase.from("crop_logs").update(updates).eq("id", id).select("*").single()
  if (error) return NextResponse.json({ error: error.message }, { status: 400 })

  const total =
    toNumber(data.seed_cost) +
    toNumber(data.fertilizer_cost) +
    toNumber(data.pesticide_cost) +
    toNumber(data.labor_cost) +
    toNumber(data.irrigation_cost) +
    toNumber(data.other_cost)

  return NextResponse.json({ item: { ...data, total_cost: total } })
}

export async function DELETE(_req: Request, { params }: { params: { id: string } }) {
  const id = params.id
  const supabase = createServerClient()
  const {
    data: { user },
    error: uerr,
  } = await supabase.auth.getUser()
  if (uerr || !user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const { error } = await supabase.from("crop_logs").delete().eq("id", id)
  if (error) return NextResponse.json({ error: error.message }, { status: 400 })
  return NextResponse.json({ ok: true })
}
