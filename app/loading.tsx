/** Generic page skeleton. Data-heavy routes add their own loading.tsx shaped like their content. */
export default function Loading() {
  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-12 sm:px-6" aria-busy="true">
      <p className="sr-only" role="status">
        Loading…
      </p>
      <div className="animate-pulse space-y-4" aria-hidden="true">
        <div className="h-9 w-2/3 rounded-lg bg-stone-200" />
        <div className="h-4 w-1/2 rounded bg-stone-200" />
        <div className="grid gap-4 pt-6 sm:grid-cols-2 lg:grid-cols-3">
          {[0, 1, 2].map((i) => (
            <div key={i} className="h-48 rounded-2xl bg-mint-50" />
          ))}
        </div>
      </div>
    </div>
  );
}
