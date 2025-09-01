"use client"

import { useState } from "react"

export default function ChatPage() {
  const [messages, setMessages] = useState<{ role: "user" | "assistant"; content: string }[]>([])
  const [input, setInput] = useState("")

  async function sendMessage() {
    if (!input.trim()) return
    const userMsg = { role: "user" as const, content: input }
    setMessages((m) => [...m, userMsg])
    setInput("")
    const res = await fetch("/api/chat", {
      method: "POST",
      body: JSON.stringify({ messages: [...messages, userMsg] }),
    })
    const data = await res.json()
    setMessages((m) => [...m, { role: "assistant", content: data.reply ?? "..." }])
  }

  return (
    <main className="mx-auto max-w-3xl px-4 py-8">
      <h1 className="text-2xl font-semibold text-gray-900">Advisory Chat</h1>
      <div className="mt-4 space-y-3 rounded border p-4">
        {messages.map((m, idx) => (
          <div key={idx} className={m.role === "user" ? "text-right" : "text-left"}>
            <span
              className={
                m.role === "user"
                  ? "rounded bg-green-600 px-3 py-1.5 text-white"
                  : "rounded bg-gray-100 px-3 py-1.5 text-gray-900"
              }
            >
              {m.content}
            </span>
          </div>
        ))}
      </div>
      <div className="mt-3 flex items-center gap-2">
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          className="flex-1 rounded border px-3 py-2"
          placeholder="Ask about crops, soil, or weather…"
        />
        <button onClick={sendMessage} className="rounded bg-green-600 px-3 py-2 text-white hover:bg-green-700">
          Send
        </button>
      </div>
      <div className="mt-6 rounded border p-4">
        <h2 className="text-lg font-medium text-gray-900">Disease Detection (Image)</h2>
        <form
          onSubmit={async (e) => {
            e.preventDefault()
            const input = document.getElementById("image") as HTMLInputElement
            if (!input?.files?.[0]) return
            const form = new FormData()
            form.append("file", input.files[0])
            const res = await fetch("/api/disease", { method: "POST", body: form })
            const data = await res.json()
            alert(`Diagnosis: ${data.label} | Confidence: ${Math.round((data.confidence ?? 0) * 100)}%`)
          }}
          className="mt-2"
        >
          <input id="image" type="file" accept="image/*" className="text-sm" />
          <button type="submit" className="ml-2 rounded bg-green-600 px-3 py-2 text-white hover:bg-green-700">
            Analyze
          </button>
        </form>
      </div>
    </main>
  )
}
