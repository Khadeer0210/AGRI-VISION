"use client"

import type React from "react"
import Providers from "@/app/providers"
import { Header } from "@/components/header"
import { ChatWidget } from "@/components/chat/chat-widget"

export default function LayoutWrapper({ children }: { children: React.ReactNode }) {
  return (
    <Providers>
      <Header />
      {children}
      <ChatWidget />
    </Providers>
  )
}
