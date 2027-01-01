export function ProductSkeleton() {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6" aria-label="Loading items">
      {Array.from({ length: 8 }).map((_, idx) => (
        <div
          key={idx}
          className="bg-white border border-[#E2E8F0] rounded-2xl overflow-hidden animate-pulse"
        >
          <div className="aspect-[4/3] w-full bg-slate-100" />
          <div className="p-4 space-y-3">
            <div className="flex items-center gap-2">
              <div className="h-4 w-14 rounded bg-slate-100" />
              <div className="h-3 w-20 rounded bg-slate-100" />
            </div>
            <div className="space-y-1.5">
              <div className="h-4 w-full rounded bg-slate-100" />
              <div className="h-4 w-3/4 rounded bg-slate-100" />
            </div>
            <div className="h-7 w-full rounded-lg bg-slate-50" />
            <div className="flex items-baseline gap-2 pt-1">
              <div className="h-6 w-20 rounded bg-slate-100" />
              <div className="h-3 w-12 rounded bg-slate-100" />
            </div>
            <div className="h-10 w-full rounded-xl bg-orange-100" />
          </div>
        </div>
      ))}
    </div>
  );
}
