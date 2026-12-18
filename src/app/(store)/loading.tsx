/** Instant skeleton while the next screen loads — no blank page between taps. */
export default function Loading() {
  return (
    <div className="container-x py-4 lg:py-8" aria-busy="true" aria-label="Loading">
      <div className="skeleton mb-4 h-40 w-full lg:h-64" />
      <div className="mb-4 flex gap-3 overflow-hidden">{Array.from({ length: 6 }, (_, i) => <div key={i} className="skeleton size-16 shrink-0 rounded-full" />)}</div>
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {Array.from({ length: 8 }, (_, i) => (
          <div key={i} className="space-y-2"><div className="skeleton aspect-square w-full" /><div className="skeleton h-3 w-4/5" /><div className="skeleton h-3 w-1/2" /></div>
        ))}
      </div>
    </div>
  );
}
