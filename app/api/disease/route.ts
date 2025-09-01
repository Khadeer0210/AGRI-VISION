import { type NextRequest, NextResponse } from "next/server"
import { put } from "@vercel/blob"

export async function POST(req: NextRequest) {
  try {
    const form = await req.formData()
    const file = form.get("image") as File | null
    if (!file) {
      return NextResponse.json({ error: "Missing image" }, { status: 400 })
    }

    const blob = await put(`disease/${Date.now()}-${file.name}`, file, { access: "public" })

    // TODO: send blob.url to a CNN inference service (e.g., fal or your FastAPI endpoint) and return real results
    return NextResponse.json({
      diagnosis: "Leaf blight (mock)",
      confidence: 0.82,
      imageUrl: blob.url,
    })
  } catch (e) {
    return NextResponse.json({ error: "Failed to process image" }, { status: 500 })
  }
}
