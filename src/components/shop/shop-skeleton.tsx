/** Placeholder while the catalogue loads, the same shape as the real thing. */
export function ShopSkeleton() {
  return (
    <div aria-busy="true" aria-label="Loading the collection" className="animate-pulse">
      <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-6 sm:gap-3">
        {Array.from({ length: 6 }, (_, i) => (
          <div key={i} className="h-[7.5rem] rounded-[1.25rem] bg-primary-100 sm:h-[8.75rem]" />
        ))}
      </div>
      <div className="mt-8 h-[4.5rem] border-y border-primary-700/15" />
      <div className="mt-8 grid gap-x-5 gap-y-10 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {Array.from({ length: 4 }, (_, i) => (
          <div key={i}>
            <div className="aspect-[4/5] rounded-[1.75rem] bg-primary-100" />
            <div className="mt-4 h-3 w-1/3 rounded bg-primary-100" />
            <div className="mt-2.5 h-4 w-2/3 rounded bg-primary-100" />
          </div>
        ))}
      </div>
    </div>
  );
}
