"use client"

export default function WeatherPage() {
  return (
    <main className="mx-auto max-w-6xl px-4 py-8">
      <h1 className="text-2xl font-semibold text-gray-900">Weather & Forecast</h1>
      <div className="mt-4 grid gap-6 md:grid-cols-2">
        <div className="rounded border p-4">
          <h2 className="text-lg font-medium text-gray-900">Current & 7-day Forecast</h2>
          <p className="mt-2 text-sm text-gray-600">Connect OpenWeatherMap / Meteomatics here.</p>
          {/* TODO: Fetch current & forecast data by coords */}
        </div>
        <div className="rounded border p-4">
          <h2 className="text-lg font-medium text-gray-900">Predictive Engine</h2>
          <p className="mt-2 text-sm text-gray-600">LSTM + SARIMAX results via ML API (FastAPI) here.</p>
          {/* TODO: Call /api/ml/climate with last 4 months features */}
        </div>
      </div>
    </main>
  )
}
