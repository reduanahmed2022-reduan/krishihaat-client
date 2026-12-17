import { Card } from '@/components/ui/card';

export function BatchCardSkeleton() {
  return (
    <Card className="h-full animate-pulse overflow-hidden" aria-hidden="true">
      <div className="aspect-[4/3] bg-line" />
      <div className="space-y-3 p-5">
        <div className="h-3 w-24 rounded-full bg-line" />
        <div className="h-5 w-4/5 rounded-full bg-line" />
        <div className="h-4 w-3/5 rounded-full bg-line" />
        <div className="h-4 w-2/5 rounded-full bg-line" />
        <div className="mt-4 rounded-control bg-section-green p-3">
          <div className="h-3 w-1/2 rounded-full bg-line" />
          <div className="mt-2 h-1.5 w-full rounded-full bg-line" />
        </div>
        <div className="flex items-end justify-between gap-3 pt-2">
          <div className="space-y-2">
            <div className="h-3 w-16 rounded-full bg-line" />
            <div className="h-6 w-24 rounded-full bg-line" />
          </div>
          <div className="h-6 w-20 rounded-full bg-line" />
        </div>
        <div className="h-9 w-full rounded-control bg-line" />
      </div>
    </Card>
  );
}
