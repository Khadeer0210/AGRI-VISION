"use client"

import type React from "react"
import "@/lib/i18n"
import { SWRConfig } from "swr"

export default function Providers({ children }: { children: React.ReactNode }) {
  return <SWRConfig value={{ fetcher: (url) => fetch(url).then((r) => r.json()) }}>{children}</SWRConfig>
}
