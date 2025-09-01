import { NextResponse, type NextRequest } from "next/server"
import { getSupabaseServer } from "@/lib/supabase/server"

export async function GET(_req: NextRequest) {
  const supabase = getSupabaseServer()
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser()
  if (userError) return NextResponse.json({ error: userError.message }, { status: 500 })
  if (!user) return NextResponse.json({ boundary: null })

  const { data, error } = await supabase
    .from("farm_boundaries")
    .select("id,name,coordinates")
    .eq("user_id", user.id)
    .maybeSingle()

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json({ boundary: data ?? null })
}

export async function POST(req: NextRequest) {
  const supabase = getSupabaseServer()
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser()
  if (userError) return NextResponse.json({ error: userError.message }, { status: 500 })
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const body = await req.json().catch(() => null)
  const coordinates = Array.isArray(body?.coordinates) ? body.coordinates : null
  const name = typeof body?.name === "string" ? body.name : null

  if (!coordinates || coordinates.length < 3) {
    return NextResponse.json({ error: "At least 3 points required" }, { status: 400 })
  }

  const { data, error } = await supabase
    .from("farm_boundaries")
    .upsert({ user_id: user.id, name, coordinates }, { onConflict: "user_id" })
    .select("id,name,coordinates")
    .maybeSingle()

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json({ ok: true, boundary: data })
}
