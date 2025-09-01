"use client"

import useSWR from "swr"
import { useState } from "react"
import { useTranslation } from "react-i18next"

const fetcher = (url: string) => fetch(url).then((r) => r.json())

export default function CropLogsPage() {
  const { t } = useTranslation()
  const { data, mutate } = useSWR("/api/crop-logs", fetcher)
  const [saving, setSaving] = useState(false)
  const [form, setForm] = useState({
    crop_name: "",
    variety: "",
    planting_date: "",
    expected_harvest_date: "",
    seed_cost: "",
    fertilizer_cost: "",
    pesticide_cost: "",
    labor_cost: "",
    irrigation_cost: "",
    other_cost: "",
    notes: "",
  })

  const submit = async () => {
    setSaving(true)
    try {
      const res = await fetch("/api/crop-logs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          seed_cost: Number(form.seed_cost || 0),
          fertilizer_cost: Number(form.fertilizer_cost || 0),
          pesticide_cost: Number(form.pesticide_cost || 0),
          labor_cost: Number(form.labor_cost || 0),
          irrigation_cost: Number(form.irrigation_cost || 0),
          other_cost: Number(form.other_cost || 0),
        }),
      })
      if (res.ok) {
        setForm({
          crop_name: "",
          variety: "",
          planting_date: "",
          expected_harvest_date: "",
          seed_cost: "",
          fertilizer_cost: "",
          pesticide_cost: "",
          labor_cost: "",
          irrigation_cost: "",
          other_cost: "",
          notes: "",
        })
        await mutate()
      } else {
        const err = await res.json().catch(() => ({}))
        alert(err.error || "Failed to save")
      }
    } finally {
      setSaving(false)
    }
  }

  return (
    <main className="mx-auto max-w-6xl px-4 py-8">
      <h1 className="text-2xl font-semibold text-gray-900">{t("logs.title", { defaultValue: "My Crop Log" })}</h1>
      <p className="mt-2 text-sm text-gray-600">
        {t("logs.desc", { defaultValue: "Track plantings, expected harvests, and costs to plan your budget." })}
      </p>

      {/* Form */}
      <section className="mt-6 rounded border p-4">
        <h2 className="text-lg font-medium">{t("logs.addEntry", { defaultValue: "Add Entry" })}</h2>
        <div className="mt-3 grid gap-3 md:grid-cols-3">
          <div>
            <label className="text-sm text-gray-700">{t("logs.cropName", { defaultValue: "Crop name" })}</label>
            <input
              className="mt-1 w-full rounded border px-2 py-2 text-sm"
              value={form.crop_name}
              onChange={(e) => setForm({ ...form, crop_name: e.target.value })}
            />
          </div>
          <div>
            <label className="text-sm text-gray-700">{t("logs.variety", { defaultValue: "Variety" })}</label>
            <input
              className="mt-1 w-full rounded border px-2 py-2 text-sm"
              value={form.variety}
              onChange={(e) => setForm({ ...form, variety: e.target.value })}
            />
          </div>
          <div>
            <label className="text-sm text-gray-700">{t("logs.plantingDate", { defaultValue: "Planting date" })}</label>
            <input
              type="date"
              className="mt-1 w-full rounded border px-2 py-2 text-sm"
              value={form.planting_date}
              onChange={(e) => setForm({ ...form, planting_date: e.target.value })}
            />
          </div>
          <div>
            <label className="text-sm text-gray-700">
              {t("logs.harvestDate", { defaultValue: "Expected harvest" })}
            </label>
            <input
              type="date"
              className="mt-1 w-full rounded border px-2 py-2 text-sm"
              value={form.expected_harvest_date}
              onChange={(e) => setForm({ ...form, expected_harvest_date: e.target.value })}
            />
          </div>
          {[
            ["seed_cost", "Seed"],
            ["fertilizer_cost", "Fertilizer"],
            ["pesticide_cost", "Pesticide"],
            ["labor_cost", "Labor"],
            ["irrigation_cost", "Irrigation"],
            ["other_cost", "Other"],
          ].map(([k, lbl]) => (
            <div key={k}>
              <label className="text-sm text-gray-700">
                {lbl} {t("logs.cost", { defaultValue: "cost" })}
              </label>
              <input
                inputMode="decimal"
                className="mt-1 w-full rounded border px-2 py-2 text-sm"
                value={(form as any)[k]}
                onChange={(e) => setForm({ ...form, [k]: e.target.value })}
              />
            </div>
          ))}
          <div className="md:col-span-3">
            <label className="text-sm text-gray-700">{t("logs.notes", { defaultValue: "Notes" })}</label>
            <textarea
              className="mt-1 w-full rounded border px-2 py-2 text-sm"
              rows={3}
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
            />
          </div>
        </div>
        <div className="mt-3">
          <button
            onClick={submit}
            disabled={saving}
            className="rounded bg-emerald-600 px-4 py-2 text-white text-sm hover:bg-emerald-700 disabled:opacity-60"
          >
            {saving ? t("common.saving", { defaultValue: "Saving..." }) : t("common.save", { defaultValue: "Save" })}
          </button>
        </div>
      </section>

      {/* List */}
      <section className="mt-6 rounded border p-4">
        <h2 className="text-lg font-medium">{t("logs.yourEntries", { defaultValue: "Your Entries" })}</h2>
        <div className="mt-3 overflow-auto">
          <table className="w-full text-sm">
            <thead className="bg-muted">
              <tr>
                <th className="p-2 text-left">Crop</th>
                <th className="p-2 text-left">Variety</th>
                <th className="p-2 text-left">Planting</th>
                <th className="p-2 text-left">Harvest</th>
                <th className="p-2 text-left">Total Cost</th>
              </tr>
            </thead>
            <tbody>
              {(data?.items || []).map((row: any) => (
                <tr key={row.id} className="odd:bg-background even:bg-muted/50">
                  <td className="p-2">{row.crop_name}</td>
                  <td className="p-2">{row.variety || "-"}</td>
                  <td className="p-2">{row.planting_date}</td>
                  <td className="p-2">{row.expected_harvest_date || "-"}</td>
                  <td className="p-2">₹ {Number(row.total_cost || 0).toFixed(2)}</td>
                </tr>
              ))}
              {(!data?.items || data.items.length === 0) && (
                <tr>
                  <td className="p-2 text-sm text-muted-foreground" colSpan={5}>
                    {t("logs.noEntries", { defaultValue: "No entries yet." })}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </main>
  )
}
