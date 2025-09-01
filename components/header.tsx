"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { useTranslation } from "react-i18next"
import { Sprout, SettingsIcon, PanelLeft } from "lucide-react"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Button } from "@/components/ui/button"
import {
  Sheet,
  SheetContent,
  SheetHeader as UISheetHeader,
  SheetTitle as UISheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"
import ThemeToggle from "@/components/theme-toggle"

const languages = [
  { code: "en", label: "English" },
  { code: "hi", label: "हिंदी" },
  { code: "ta", label: "தமிழ்" },
  { code: "te", label: "తెలుగు" },
  { code: "mr", label: "मराठी" },
]

export function Header() {
  const { t, i18n } = useTranslation()
  const [lang, setLang] = useState(i18n.language || "en")
  const [open, setOpen] = useState(false)

  useEffect(() => {
    const stored = typeof window !== "undefined" ? localStorage.getItem("lang") : null
    if (stored && stored !== i18n.language) {
      i18n.changeLanguage(stored)
      setLang(stored)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  function changeLanguage(code: string) {
    i18n.changeLanguage(code)
    setLang(code)
    localStorage.setItem("lang", code)
  }

  return (
    <header className="border-b bg-white text-gray-900">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            className="flex items-center justify-center h-8 w-8 rounded bg-green-600 text-white transition transform hover:scale-105 active:scale-95 focus:outline-none focus:ring-2 focus:ring-green-500"
            aria-label="Toggle dashboard"
            aria-controls="main-dashboard"
            aria-expanded={open}
          >
            <Sprout
              className={`h-5 w-5 transition-transform duration-300 ${open ? "rotate-12 scale-110" : "rotate-0"}`}
            />
          </button>
          <Link
            href="/"
            className="text-lg font-semibold transition-colors hover:text-green-700"
            onClick={(e) => {
              e.preventDefault()
              setOpen((v) => !v)
            }}
          >
            AgriVision
          </Link>

          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild>
              <Button variant="outline" size="sm" className="ml-3 hidden md:inline-flex bg-transparent">
                <PanelLeft className="h-4 w-4 mr-2" />
                Dashboard
              </Button>
            </SheetTrigger>
            <SheetContent
              side="left"
              id="main-dashboard"
              className="w-80 will-change-transform transition-transform duration-300 ease-out data-[state=open]:translate-x-0 data-[state=closed]:-translate-x-full"
            >
              <UISheetHeader>
                <UISheetTitle>Dashboard</UISheetTitle>
              </UISheetHeader>
              <nav className="mt-4 grid gap-2">
                <Link href="/my-farm" onClick={() => setOpen(false)} className="rounded px-3 py-2 hover:bg-muted">
                  My Farm
                </Link>
                <Link href="/weather" onClick={() => setOpen(false)} className="rounded px-3 py-2 hover:bg-muted">
                  Weather
                </Link>
                <Link href="/live-map" onClick={() => setOpen(false)} className="rounded px-3 py-2 hover:bg-muted">
                  Live Weather Map
                </Link>
                <Link href="/crop-library" onClick={() => setOpen(false)} className="rounded px-3 py-2 hover:bg-muted">
                  Crop Library
                </Link>
              </nav>
            </SheetContent>
          </Sheet>
        </div>

        <nav className="hidden gap-6 md:flex">
          <Link href="/" className="hover:text-green-700">
            Home
          </Link>
          <Link href="/impact" className="hover:text-green-700">
            Our Impact
          </Link>
          <Link href="/notifications" className="hover:text-green-700">
            Notifications
          </Link>
        </nav>

        <div className="flex items-center gap-3">
          <label htmlFor="lang" className="sr-only">
            Language
          </label>
          <select
            id="lang"
            value={lang}
            onChange={(e) => changeLanguage(e.target.value)}
            className="rounded border px-2 py-1 text-sm"
            aria-label="Language"
          >
            {languages.map((l) => (
              <option key={l.code} value={l.code}>
                {l.label}
              </option>
            ))}
          </select>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" aria-label="Settings">
                <SettingsIcon className="h-5 w-5" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuLabel>Settings</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem asChild>
                <Link href="/profile">Profile</Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild>
                <Link href="/login">Log in</Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild>
                <Link href="/logout">Log out</Link>
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <div className="px-2 py-1.5">
                <ThemeToggle />
              </div>
            </DropdownMenuContent>
          </DropdownMenu>

          <Button variant="outline" size="sm" className="md:hidden bg-transparent" onClick={() => setOpen(true)}>
            <PanelLeft className="h-4 w-4 mr-2" />
            Dashboard
          </Button>
        </div>
      </div>
    </header>
  )
}
