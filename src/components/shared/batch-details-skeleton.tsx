import { Card } from '@/components/ui/card';

export function BatchDetailsSkeleton() {
  return (
    <div className="public-container section-spacing" role="status" aria-live="polite">
      <span className="sr-only">Loading harvest details</span>
      <div className="animate-pulse space-y-6">
        <div className="h-4 w-40 rounded-full bg-line" />
        <div className="h-10 w-2/3 rounded-card bg-line sm:h-12" />
        <div className="grid gap-8 lg:grid-cols-[1.35fr_0.65fr]">
          <div className="space-y-5">
            <div className="aspect-[16/10] rounded-card bg-line" />
            <div className="space-y-3">
              <div className="h-4 w-1/3 rounded-full bg-line" />
              <div className="h-4 w-full rounded-full bg-line" />
              <div className="h-4 w-5/6 rounded-full bg-line" />
              <div className="h-4 w-2/3 rounded-full bg-line" />
            </div>
            <div className="grid gap-3 sm:grid-cols-3">
              {[0, 1, 2].map((item) => (
                <div key={item} className="h-20 rounded-card bg-line" />
              ))}
            </div>
          </div>
          <Card className="h-fit space-y-4 p-6">
            <div className="h-5 w-1/2 rounded-full bg-line" />
            <div className="h-4 w-full rounded-full bg-line" />
            <div className="h-4 w-4/5 rounded-full bg-line" />
            <div className="h-11 w-full rounded-control bg-line" />
          </Card>
        </div>
      </div>
    </div>
  );
}
