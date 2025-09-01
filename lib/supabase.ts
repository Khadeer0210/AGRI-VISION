import { cookies } from "next/headers"
import { createBrowserClient, createServerClient, type CookieOptions } from "@supabase/ssr"

let browserSupabase: ReturnType<typeof createBrowserClient> | null = null

export function getSupabaseBrowser() {
  if (!browserSupabase) {
    browserSupabase = createBrowserClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    )
  }
  return browserSupabase
}

export function getSupabaseServer() {
  const cookieStore = cookies()
  const cookieOptions: CookieOptions = {
    name: "sb",
    domain: undefined,
    path: "/",
    sameSite: "lax",
  }
  return createServerClient(process.env.SUPABASE_URL!, process.env.SUPABASE_ANON_KEY!, {
    cookies: {
      get(name: string) {
        return cookieStore.get(name)?.value
      },
      set(name: string, value: string, options: CookieOptions) {
        cookieStore.set({ name, value, ...options })
      },
      remove(name: string, options: CookieOptions) {
        cookieStore.set({ name, value: "", ...options })
      },
    },
  })
}
