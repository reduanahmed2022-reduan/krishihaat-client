export const ROLES = {
  user: 'user',
  operator: 'operator',
  admin: 'admin',
} as const;

export type Role = (typeof ROLES)[keyof typeof ROLES];

export const CROP_CATEGORIES = [
  'Fruit',
  'Vegetable',
  'Rice & Grain',
  'Fish',
  'Honey & Dairy',
  'Spice',
] as const;

export type CropCategory = (typeof CROP_CATEGORIES)[number];

export const BATCH_STATUSES = {
  open: 'open',
  dispatched: 'dispatched',
  delivered: 'delivered',
  cancelled: 'cancelled',
} as const;

export type BatchStatus = (typeof BATCH_STATUSES)[keyof typeof BATCH_STATUSES];

export const ORDER_STATUSES = {
  pending: 'pending',
  confirmed: 'confirmed',
  dispatched: 'dispatched',
  delivered: 'delivered',
  failed: 'failed',
  cancelled: 'cancelled',
} as const;

export type OrderStatus = (typeof ORDER_STATUSES)[keyof typeof ORDER_STATUSES];

export const PAYMENT_STATUSES = {
  unpaid: 'unpaid',
  paid: 'paid',
  refundPending: 'refund_pending',
} as const;

export type PaymentStatus = (typeof PAYMENT_STATUSES)[keyof typeof PAYMENT_STATUSES];

export const PAYMENT_RECORD_STATUSES = {
  valid: 'VALID',
  failed: 'FAILED',
  cancelled: 'CANCELLED',
} as const;

export type PaymentRecordStatus =
  (typeof PAYMENT_RECORD_STATUSES)[keyof typeof PAYMENT_RECORD_STATUSES];

export const BATCH_SORT_OPTIONS = {
  priceAsc: 'price-asc',
  priceDesc: 'price-desc',
  harvestAsc: 'harvest-asc',
  newest: 'newest',
} as const;

export type BatchSortOption = (typeof BATCH_SORT_OPTIONS)[keyof typeof BATCH_SORT_OPTIONS];

export const PUBLIC_SORT_OPTIONS = [
  { value: BATCH_SORT_OPTIONS.priceAsc, label: 'Price: Low to High' },
  { value: BATCH_SORT_OPTIONS.priceDesc, label: 'Price: High to Low' },
  { value: BATCH_SORT_OPTIONS.harvestAsc, label: 'Harvest Date: Soonest' },
] as const;

export const BRAND = {
  name: 'KrishiHaat',
  tagline: 'Harvest, straight from the farmer.',
  contactEmail: 'hello@krishihaat.example',
  contactPhone: '+880 1700 000000',
  contactAddress: 'Dhaka, Bangladesh',
} as const;
