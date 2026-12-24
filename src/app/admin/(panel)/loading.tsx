export default function AdminLoading() {
  return (
    <div className="mx-auto max-w-5xl animate-pulse space-y-5">
      <div>
        <div className="h-8 w-56 rounded-lg bg-line" />
        <div className="mt-2 h-4 w-80 max-w-full rounded bg-line/70" />
      </div>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="h-28 rounded-xl border border-line bg-white p-5">
            <div className="h-6 w-6 rounded bg-line" />
            <div className="mt-4 h-5 w-3/4 rounded bg-line" />
            <div className="mt-2 h-3 w-1/2 rounded bg-line/70" />
          </div>
        ))}
      </div>
      <div className="rounded-xl border border-line bg-white p-5 space-y-3">
        <div className="h-6 w-48 rounded bg-line" />
        {[1, 2, 3, 4, 5].map((i) => (
          <div key={i} className="flex items-center justify-between gap-4 border-t border-line/60 pt-3">
            <div className="space-y-1.5 flex-1">
              <div className="h-4 w-2/3 rounded bg-line" />
              <div className="h-3 w-1/3 rounded bg-line/70" />
            </div>
            <div className="h-7 w-20 rounded-full bg-line" />
          </div>
        ))}
      </div>
    </div>
  );
}
