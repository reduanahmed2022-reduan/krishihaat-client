export function labelOrderStatus(status: string): string {
  const map: Record<string, string> = {
    pending: 'Pending',
    confirmed: 'Confirmed',
    dispatched: 'Dispatched',
    delivered: 'Delivered',
    failed: 'Failed',
    cancelled: 'Cancelled',
  };
  return map[status] ?? status;
}

export function labelPaymentStatus(status: string): string {
  const map: Record<string, string> = {
    unpaid: 'Unpaid',
    paid: 'Paid',
    refund_pending: 'Refund Pending',
  };
  return map[status] ?? status;
}

export function orderTone(status: string): 'green' | 'amber' | 'red' | 'gray' {
  if (status === 'confirmed' || status === 'delivered') return 'green';
  if (status === 'dispatched' || status === 'pending') return 'amber';
  if (status === 'failed' || status === 'cancelled') return 'red';
  return 'gray';
}

export function paymentTone(status: string): 'green' | 'amber' | 'red' | 'gray' {
  if (status === 'paid') return 'green';
  if (status === 'refund_pending') return 'amber';
  if (status === 'unpaid') return 'red';
  return 'gray';
}

export function StatusPill({ label, tone }: { label: string; tone: 'green' | 'amber' | 'red' | 'gray' }) {
  const styles = {
    green: 'bg-brand-primary/10 text-brand-deep border-brand-primary/20',
    amber: 'bg-amber-50 text-amber-800 border-amber-200',
    red: 'bg-danger/10 text-danger border-danger/20',
    gray: 'bg-cream text-muted border-line',
  }[tone];

  return <span className={`inline-flex rounded-full border px-2.5 py-1 text-xs font-semibold ${styles}`}>{label}</span>;
}
