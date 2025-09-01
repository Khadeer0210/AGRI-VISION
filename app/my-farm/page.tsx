"use client"

import { useTranslation } from "react-i18next"
import FarmBoundaryMap from "@/components/map/farm-boundary-map"
import { useState } from "react"

export default function MyFarmPage() {
  const { t } = useTranslation()
  const [lab, setLab] = useState({ ph: "", n: "", p: "", k: "" })
  const [soilResult, setSoilResult] = useState<{ diagnosis: string; prescription: string[] } | null>(null)
  const [loading, setLoading] = useState(false)

  return (
    <main className="mx-auto max-w-6xl px-4 py-8">
      <h1 className="text-balance text-2xl font-semibold text-gray-900">{t("nav.myFarm")}</h1>

      <section className="mt-6 grid gap-6 md:grid-cols-2">
        <div>
          <h2 className="text-lg font-medium text-gray-900">Soil Health</h2>
          <div className="mt-3 grid gap-3">
            <div className="rounded border p-3">
              <p className="text-sm text-gray-600">pH: —</p>
              <p className="text-sm text-gray-600">N-P-K: —</p>
              <p className="text-sm text-gray-600">Type: —</p>
              <p className="text-sm text-gray-600">Organic Matter: —</p>
            </div>
            <form
              className="rounded border p-3"
              onSubmit={async (e) => {
                e.preventDefault()
                setLoading(true)
                setSoilResult(null)
                try {
                  const res = await fetch("/api/soil/analyze", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                      ph: Number.parseFloat(lab.ph),
                      n: Number.parseFloat(lab.n),
                      p: Number.parseFloat(lab.p),
                      k: Number.parseFloat(lab.k),
                    }),
                  })
                  const data = await res.json()
                  setSoilResult(data)
                } finally {
                  setLoading(false)
                }
              }}
            >
              <h3 className="mb-2 text-sm font-medium text-gray-900">Lab Report</h3>
              <div className="grid grid-cols-2 gap-3">
                <label className="text-sm">
                  pH
                  <input
                    value={lab.ph}
                    onChange={(e) => setLab((s) => ({ ...s, ph: e.target.value }))}
                    className="mt-1 w-full rounded border px-2 py-1"
                  />
                </label>
                <label className="text-sm">
                  N
                  <input
                    value={lab.n}
                    onChange={(e) => setLab((s) => ({ ...s, n: e.target.value }))}
                    className="mt-1 w-full rounded border px-2 py-1"
                  />
                </label>
                <label className="text-sm">
                  P
                  <input
                    value={lab.p}
                    onChange={(e) => setLab((s) => ({ ...s, p: e.target.value }))}
                    className="mt-1 w-full rounded border px-2 py-1"
                  />
                </label>
                <label className="text-sm">
                  K
                  <input
                    value={lab.k}
                    onChange={(e) => setLab((s) => ({ ...s, k: e.target.value }))}
                    className="mt-1 w-full rounded border px-2 py-1"
                  />
                </label>
              </div>
              <button
                type="submit"
                className="mt-3 rounded bg-green-600 px-3 py-1.5 text-sm text-white hover:bg-green-700"
                disabled={loading}
              >
                {loading ? "Analyzing..." : "Analyze"}
              </button>

              {soilResult && (
                <div className="mt-3 rounded border border-green-300 bg-green-50 p-3">
                  <p className="text-sm font-medium text-green-900">Diagnosis</p>
                  <p className="text-sm text-green-800 mt-1">{soilResult.diagnosis}</p>
                  <p className="text-sm font-medium text-green-900 mt-3">Prescription</p>
                  <ul className="mt-1 list-disc pl-5 text-sm text-green-800">
                    {soilResult.prescription.map((p, i) => (
                      <li key={i}>{p}</li>
                    ))}
                  </ul>
                </div>
              )}
            </form>
          </div>
        </div>

        <div>
          <h2 className="text-lg font-medium text-gray-900">Farm Map</h2>
          <p className="mt-1 text-sm text-gray-600">Plot boundaries and view soil/weather overlays.</p>
          <div className="mt-3">
            <FarmBoundaryMap />
          </div>
        </div>
      </section>
    </main>
  )
}
