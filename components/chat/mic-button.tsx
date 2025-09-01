"use client"

import { useEffect, useRef, useState } from "react"

type Props = {
  onResult: (text: string) => void
}

export function MicButton({ onResult }: Props) {
  const [recording, setRecording] = useState(false)
  const recRef = useRef<any>(null)

  useEffect(() => {
    return () => {
      try {
        if (recRef.current) recRef.current.stop()
      } catch {}
    }
  }, [])

  const start = () => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition || null
    if (!SpeechRecognition) {
      alert("Speech recognition is not supported in this browser.")
      return
    }
    const recognition = new SpeechRecognition()
    recognition.lang = navigator.language || "en-US"
    recognition.interimResults = false
    recognition.maxAlternatives = 1
    recognition.onresult = (e: any) => {
      const transcript = e.results?.[0]?.[0]?.transcript
      if (transcript) onResult(transcript)
    }
    recognition.onend = () => setRecording(false)
    recognition.onerror = () => setRecording(false)
    recRef.current = recognition
    setRecording(true)
    recognition.start()
  }

  const stop = () => {
    try {
      if (recRef.current) recRef.current.stop()
    } catch {}
    setRecording(false)
  }

  return (
    <button
      type="button"
      onClick={recording ? stop : start}
      className={`rounded border px-2 py-1 text-sm ${recording ? "bg-red-600 text-white border-red-700" : ""}`}
      aria-pressed={recording}
      aria-label={recording ? "Stop recording" : "Start recording"}
      title={recording ? "Stop recording" : "Start recording"}
    >
      {recording ? "Stop" : "Mic"}
    </button>
  )
}
