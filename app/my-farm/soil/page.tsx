"use client"

import type React from "react"
import { Checkbox } from "@/components/ui/checkbox"
import { useState } from "react"
import { useTranslation } from "react-i18next"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"

type AnalysisResult = {
  score: number
  issues: string[]
  recommendations: { title: string; description: string; qtyPerHectare?: string }[]
  normalized: Record<string, number | null>
}

export default function SoilHealthPage() {
  const { t } = useTranslation()
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState<AnalysisResult | null>(null)
  const [form, setForm] = useState({
    ph: "",
    n: "",
    p: "",
    k: "",
    organicMatter: "",
    ec: "",
    zn: "",
    fe: "",
    mn: "",
    cu: "",
    s: "",
  })
  const [saveToAccount, setSaveToAccount] = useState(false)

  const onChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target
    setForm((f) => ({ ...f, [name]: value }))
  }

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setResult(null)
    try {
      const payload = Object.fromEntries(
        Object.entries(form).map(([k, v]) => [k, v === "" ? undefined : Number(v)]),
      ) as Record<string, number | undefined>
      const res = await fetch("/api/soil/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...payload, save: saveToAccount }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data?.error || "Failed to analyze")
      setResult(data as AnalysisResult)
    } catch (err) {
      alert((err as Error).message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="mx-auto max-w-5xl px-4 py-8">
      <div className="mb-6">
        <h1 className="text-balance text-2xl font-semibold">
          {t("soil.title", { defaultValue: "Soil Health Dashboard" })}
        </h1>
        <p className="mt-1 text-muted-foreground">
          {t("soil.subtitle", {
            defaultValue: "Enter your lab-tested soil values to get a diagnosis and field-ready recommendations.",
          })}
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>{t("soil.labForm", { defaultValue: "Lab Report Input" })}</CardTitle>
            <CardDescription>
              {t("soil.units", {
                defaultValue: "Use consistent units (pH, N-P-K ~ kg/ha or equivalent, OM %). Leave blanks if unknown.",
              })}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={submit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="ph">pH</Label>
                  <Input id="ph" name="ph" value={form.ph} onChange={onChange} inputMode="decimal" />
                </div>
                <div>
                  <Label htmlFor="organicMatter">{t("soil.om", { defaultValue: "Organic Matter (%)" })}</Label>
                  <Input
                    id="organicMatter"
                    name="organicMatter"
                    value={form.organicMatter}
                    onChange={onChange}
                    inputMode="decimal"
                  />
                </div>
                <div>
                  <Label htmlFor="n">{t("soil.nitrogen", { defaultValue: "Nitrogen (N)" })}</Label>
                  <Input id="n" name="n" value={form.n} onChange={onChange} inputMode="decimal" />
                </div>
                <div>
                  <Label htmlFor="p">{t("soil.phosphorus", { defaultValue: "Phosphorus (P)" })}</Label>
                  <Input id="p" name="p" value={form.p} onChange={onChange} inputMode="decimal" />
                </div>
                <div>
                  <Label htmlFor="k">{t("soil.potassium", { defaultValue: "Potassium (K)" })}</Label>
                  <Input id="k" name="k" value={form.k} onChange={onChange} inputMode="decimal" />
                </div>
                <div>
                  <Label htmlFor="ec">{t("soil.ec", { defaultValue: "EC (dS/m)" })}</Label>
                  <Input id="ec" name="ec" value={form.ec} onChange={onChange} inputMode="decimal" />
                </div>
                <div>
                  <Label htmlFor="zn">{t("soil.zn", { defaultValue: "Zinc (Zn)" })}</Label>
                  <Input id="zn" name="zn" value={form.zn} onChange={onChange} inputMode="decimal" />
                </div>
                <div>
                  <Label htmlFor="fe">{t("soil.fe", { defaultValue: "Iron (Fe)" })}</Label>
                  <Input id="fe" name="fe" value={form.fe} onChange={onChange} inputMode="decimal" />
                </div>
                <div>
                  <Label htmlFor="mn">{t("soil.mn", { defaultValue: "Manganese (Mn)" })}</Label>
                  <Input id="mn" name="mn" value={form.mn} onChange={onChange} inputMode="decimal" />
                </div>
                <div>
                  <Label htmlFor="cu">{t("soil.cu", { defaultValue: "Copper (Cu)" })}</Label>
                  <Input id="cu" name="cu" value={form.cu} onChange={onChange} inputMode="decimal" />
                </div>
                <div>
                  <Label htmlFor="s">{t("soil.s", { defaultValue: "Sulphur (S)" })}</Label>
                  <Input id="s" name="s" value={form.s} onChange={onChange} inputMode="decimal" />
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Checkbox id="save" checked={saveToAccount} onCheckedChange={(val) => setSaveToAccount(Boolean(val))} />
                <Label htmlFor="save">{t("soil.save", { defaultValue: "Save to my account" })}</Label>
              </div>
              <Button type="submit" disabled={loading}>
                {loading
                  ? t("soil.analyzing", { defaultValue: "Analyzing..." })
                  : t("soil.analyze", { defaultValue: "Analyze Soil" })}
              </Button>
            </form>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>{t("soil.results", { defaultValue: "Results" })}</CardTitle>
            <CardDescription>
              {t("soil.resultsDesc", { defaultValue: "Diagnosis and recommendations based on your inputs." })}
            </CardDescription>
          </CardHeader>
          <CardContent>
            {!result ? (
              <p className="text-sm text-muted-foreground">
                {t("soil.noResults", { defaultValue: "No analysis yet. Submit the form to see results." })}
              </p>
            ) : (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm">{t("soil.score", { defaultValue: "Soil Health Score" })}</span>
                  <span className="text-lg font-semibold">{result.score}/100</span>
                </div>
                {result.issues.length > 0 && (
                  <div>
                    <p className="text-sm font-medium">{t("soil.issues", { defaultValue: "Detected Issues" })}</p>
                    <ul className="mt-2 list-disc pl-5 text-sm">
                      {result.issues.map((i, idx) => (
                        <li key={idx}>{i}</li>
                      ))}
                    </ul>
                  </div>
                )}
                {result.recommendations.length > 0 && (
                  <div>
                    <p className="text-sm font-medium">
                      {t("soil.recommendations", { defaultValue: "Recommendations" })}
                    </p>
                    <ul className="mt-2 space-y-2">
                      {result.recommendations.map((r, idx) => (
                        <li key={idx} className="rounded border p-2">
                          <p className="text-sm font-medium">{r.title}</p>
                          <p className="text-sm text-muted-foreground">{r.description}</p>
                          {r.qtyPerHectare && (
                            <p className="text-xs text-muted-foreground">
                              {t("soil.qty", { defaultValue: "Qty/ha:" })} {r.qtyPerHectare}
                            </p>
                          )}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </main>
  )
}
