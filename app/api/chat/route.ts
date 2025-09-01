import { type NextRequest, NextResponse } from "next/server"
import { generateText } from "ai"
import { xai } from "@ai-sdk/xai"

export async function POST(req: NextRequest) {
  const body = await req.json()
  const messages = (body?.messages ?? []) as { role: string; content: string }[]

  const userText = messages
    .filter((m) => m.role === "user")
    .map((m) => m.content)
    .join("\n\n")

  const { text } = await generateText({
    model: xai("grok-4"),
    prompt: `You are AGRI VISION, a multi-lingual agricultural advisor. Be concise, practical, and safe.
User message(s):
${userText}
`,
  })

  // Return in the shape the ChatWidget expects
  return NextResponse.json({ text })
}
