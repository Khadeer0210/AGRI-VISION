export default function ImpactPage() {
  return (
    <main className="mx-auto max-w-4xl px-4 py-8">
      <h1 className="text-2xl font-semibold text-gray-900">Our Impact</h1>
      <section className="mt-4 space-y-4">
        <div className="rounded border p-4">
          <h2 className="text-lg font-medium text-gray-900">SDG 1 & 2</h2>
          <p className="mt-1 text-gray-700">
            Increase yields and reduce losses for food security and income stability.
          </p>
        </div>
        <div className="rounded border p-4">
          <h2 className="text-lg font-medium text-gray-900">SDG 12</h2>
          <p className="mt-1 text-gray-700">Optimize water and fertilizer use to prevent waste.</p>
        </div>
        <div className="rounded border p-4">
          <h2 className="text-lg font-medium text-gray-900">SDG 13</h2>
          <p className="mt-1 text-gray-700">Climate-resilient practices via localized forecasts and advisories.</p>
        </div>
      </section>
    </main>
  )
}
