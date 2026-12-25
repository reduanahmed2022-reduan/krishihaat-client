import { Card } from '@/components/ui/card';

export function BatchCardSkeleton() {
  return (
    <Card className="h-full animate-pulse overflow-hidden" aria-hidden="true">
      <div className="aspect-[4/3] bg-line" />
      <div className="flex flex-1 flex-col p-4">
        <div className="flex min-h-[1.5rem] items-start justify-between gap-2">
          <div className="h-3 w-20 rounded-full bg-line" />
          <div className="h-6 w-16 rounded-full bg-line" />
        </div>
        <div className="mt-1.5 space-y-2">
          <div className="h-5 w-4/5 rounded-full bg-line" />
          <div className="h-5 w-2/3 rounded-full bg-line" />
        </div>
        <div className="mt-2 space-y-1.5">
          <div className="h-4 w-full rounded-full bg-line" />
          <div className="h-4 w-2/3 rounded-full bg-line" />
        </div>
        <div className="mt-3 rounded-control bg-section-green p-2.5">
          <div className="h-3 w-1/2 rounded-full bg-line" />
          <div className="mt-1.5 h-1.5 w-full rounded-full bg-line" />
        </div>
        <div className="mt-3 space-y-1.5">
          <div className="h-3 w-16 rounded-full bg-line" />
          <div className="h-6 w-28 rounded-full bg-line" />
        </div>
        <div className="mt-auto pt-3">
          <div className="mb-2 h-3 w-3/4 rounded-full bg-line/0" />
          <div className="h-9 w-full rounded-control bg-line" />
        </div>
      </div>
    </Card>
  );
}
