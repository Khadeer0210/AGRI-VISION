"use client"

import { useState } from "react"
import { useTranslation } from "react-i18next"

type Message = { role: "user" | "assistant"; content: string }

const ChatWidget = () => {
  const { t } = useTranslation()
  const [open, setOpen] = useState(false)
  const [messages, setMessages] = useState<Message[]>([])
  const [input, setInput] = useState("")
  const [uploading, setUploading] = useState(false)

  const send = async () => {
    if (!input.trim()) return
    const next = [...messages, { role: "user", content: input }]
    setMessages(next)
    setInput("")
    const res = await fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ messages: next }),
    })
    const data = await res.json()
    setMessages((m) => [...m, { role: "assistant", content: data.text }])
  }

  const onImage = async (f: File) => {
    setUploading(true)
    try {
      const form = new FormData()
      form.append("image", f)
      const res = await fetch("/api/disease", { method: "POST", body: form })
      const data = await res.json()
      setMessages((m) => [...m, { role: "assistant", content: data.diagnosis }])
    } finally {
      setUploading(false)
    }
  }

  return (
    <>
      <button
        aria-label={t("chat.openAria") || "Open advisory chat"}
        onClick={() => setOpen((o) => !o)}
        className="fixed bottom-4 right-4 bg-emerald-600 text-white px-4 py-2 rounded-full shadow"
      >
        {t("chat.title")}
      </button>

      {open && (
        <div className="fixed bottom-20 right-4 w-[360px] max-w-[90vw] bg-background border rounded-lg shadow-lg flex flex-col">
          <div className="px-3 py-2 border-b font-medium">{t("chat.title")}</div>
          <div className="p-3 space-y-2 max-h-80 overflow-auto">
            {messages.map((m, i) => (
              <div key={i} className={m.role === "user" ? "text-right" : "text-left"}>
                <div
                  className={`inline-block px-3 py-2 rounded-md ${m.role === "user" ? "bg-emerald-600 text-white" : "bg-muted"}`}
                >
                  {m.content}
                </div>
              </div>
            ))}
            {uploading && <div className="text-sm text-muted-foreground">{t("chat.diseaseAnalyzing")}</div>}
          </div>
          <div className="p-3 border-t flex items-center gap-2">
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={t("chat.placeholder")}
              className="flex-1 border rounded-md px-2 py-2 text-sm"
            />
            <button onClick={send} className="bg-emerald-700 text-white px-3 py-2 rounded-md text-sm">
              {t("chat.send")}
            </button>
            <label className="text-sm underline cursor-pointer">
              {t("chat.uploadImage")}
              <input
                type="file"
                accept="image/*"
                className="sr-only"
                onChange={(e) => e.target.files && onImage(e.target.files[0])}
              />
            </label>
          </div>
        </div>
      )}
    </>
  )
}

export default ChatWidget
export { ChatWidget }
