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
    green: 'bg-[#ECF8F1] text-[#1F7A4A] border-[#CFE8D9]',
    amber: 'bg-[#FFF8E8] text-[#9A6700] border-[#F2DEA8]',
    red: 'bg-[#FDECEC] text-[#B44646] border-[#F2CACA]',
    gray: 'bg-[#F6F8F9] text-muted border-line',
  }[tone];

  return <span className={`inline-flex rounded-full border px-2.5 py-1 text-xs font-semibold ${styles}`}>{label}</span>;
}
