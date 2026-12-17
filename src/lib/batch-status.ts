import type { BatchStatus } from '@/lib/constants';
import type { Batch } from '@/types/public';

export type BatchAvailabilityState = 'available' | 'sold-out' | 'past-harvest' | 'closed';

export interface BatchAvailability {
  state: BatchAvailabilityState;
  label: string;
  reason: string;
  canOrder: boolean;
}

type BatchFacts = Pick<Batch, 'status' | 'availableKg' | 'harvestDate'>;

const statusLabels: Record<BatchStatus, string> = {
  open: 'Open',
  dispatched: 'Dispatched',
  delivered: 'Delivered',
  cancelled: 'Cancelled',
};

export function getBatchAvailability(batch: BatchFacts, now: Date = new Date()): BatchAvailability {
  if (batch.status !== 'open') {
    const label = statusLabels[batch.status] ?? 'Closed';
    return {
      state: 'closed',
      label,
      reason: `This harvest is ${label.toLowerCase()} and is no longer taking pre-orders.`,
      canOrder: false,
    };
  }

  if (batch.availableKg <= 0) {
    return {
      state: 'sold-out',
      label: 'Sold Out',
      reason: 'Every kilogram in this harvest is already reserved.',
      canOrder: false,
    };
  }

  if (new Date(batch.harvestDate).getTime() <= now.getTime()) {
    return {
      state: 'past-harvest',
      label: 'Harvest Passed',
      reason: 'The harvest date has passed, so pre-orders are closed.',
      canOrder: false,
    };
  }

  return {
    state: 'available',
    label: 'Open',
    reason: '',
    canOrder: true,
  };
}
