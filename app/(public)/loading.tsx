// Shown the moment a link is clicked, while the server is still loading the next page.
// Without it the old page stays on screen until all the data has arrived.
export default function Loading() {
  return (
    <div role="status" aria-label="Loading" className="min-h-screen animate-pulse">
      <div className="bg-gradient-to-br from-brand-700 to-brand-800">
        <div className="container flex flex-col items-center gap-4 py-16">
          <div className="h-10 w-64 max-w-full rounded-lg bg-white/20" />
          <div className="h-4 w-80 max-w-full rounded bg-white/10" />
        </div>
      </div>
      <div className="section">
        <div className="container grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }, (_, i) => (
            <div key={i} className="h-48 rounded-2xl bg-slate-100" />
          ))}
        </div>
      </div>
    </div>
  );
}
