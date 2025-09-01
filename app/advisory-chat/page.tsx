"use client"

import ChatWidget from "@/components/chat/chat-widget"

export default function AdvisoryChatPage() {
  return (
    <main className="mx-auto max-w-3xl px-4 py-8">
      <h1 className="text-2xl font-semibold text-gray-900">Advisory Chat</h1>
      <p className="mt-2 text-sm text-gray-600">
        Ask questions in your language, use the mic for voice input, or upload plant images for disease diagnosis.
      </p>
      <div className="mt-4">
        <ChatWidget />
      </div>
    </main>
  )
}
