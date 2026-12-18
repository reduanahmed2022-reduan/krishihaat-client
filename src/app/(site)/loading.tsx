export default function Loading() {
  return (
    <div className="public-container section-spacing" role="status" aria-live="polite">
      <span className="sr-only">Loading page</span>
      <div className="animate-pulse space-y-6">
        <div className="h-4 w-32 rounded-full bg-line" />
        <div className="h-12 w-3/4 rounded-card bg-line sm:h-16" />
        <div className="h-4 w-full max-w-xl rounded-full bg-line" />
        <div className="grid gap-6 pt-8 sm:grid-cols-2 lg:grid-cols-3">
          {[0, 1, 2, 3, 4, 5].map((item) => (
            <div key={item} className="h-80 rounded-card border border-line bg-surface">
              <div className="h-44 rounded-t-card bg-line" />
              <div className="space-y-3 p-5">
                <div className="h-4 w-2/3 rounded-full bg-line" />
                <div className="h-4 w-1/2 rounded-full bg-line" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
