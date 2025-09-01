import { NextResponse } from "next/server"
import { createServerClient } from "@/lib/supabase/server"

export async function GET() {
  const supabase = createServerClient()
  const {
    data: { user },
    error: uerr,
  } = await supabase.auth.getUser()
  if (uerr || !user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  const { data, error } = await supabase
    .from("notifications")
    .select("*")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false })
  if (error) return NextResponse.json({ error: error.message }, { status: 400 })
  return NextResponse.json({ items: data || [] })
}

export async function POST(req: Request) {
  const supabase = createServerClient()
  const {
    data: { user },
    error: uerr,
  } = await supabase.auth.getUser()
  if (uerr || !user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  const body = await req.json()
  const payload = {
    user_id: user.id,
    type: body.type || "info",
    message: String(body.message || "").trim(),
  }
  if (!payload.message) return NextResponse.json({ error: "Message required" }, { status: 400 })
  const { data, error } = await supabase.from("notifications").insert(payload).select("*").single()
  if (error) return NextResponse.json({ error: error.message }, { status: 400 })
  return NextResponse.json({ item: data }, { status: 201 })
}
