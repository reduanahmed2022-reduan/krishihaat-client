import { apiFetch, apiFetchEnvelope, type ApiEnvelope } from '@/lib/api';
import type { Batch, BatchListResponse, BatchQuery } from '@/types/public';

function setParam(params: URLSearchParams, key: string, value: string | number | undefined): void {
  if (value !== undefined && value !== '') {
    params.set(key, String(value));
  }
}

export function buildBatchQueryString(query: BatchQuery): string {
  const params = new URLSearchParams();

  setParam(params, 'available', query.available);
  setParam(params, 'search', query.search);
  setParam(params, 'category', query.category);
  setParam(params, 'district', query.district);
  setParam(params, 'sort', query.sort);
  setParam(params, 'group', query.group);
  setParam(params, 'page', query.page);
  setParam(params, 'limit', query.limit);

  return params.toString();
}

function toListResponse(
  envelope: ApiEnvelope<Batch[]>,
  query: BatchQuery,
): BatchListResponse {
  const data = Array.isArray(envelope.data) ? envelope.data : [];
  const total = typeof envelope.total === 'number' ? envelope.total : data.length;
  const limit = typeof envelope.limit === 'number' ? envelope.limit : (query.limit ?? data.length);
  const page = typeof envelope.page === 'number' ? envelope.page : (query.page ?? 1);
  const totalPages =
    typeof envelope.totalPages === 'number'
      ? envelope.totalPages
      : (total === 0 ? 0 : Math.ceil(total / Math.max(limit, 1)));

  return { data, total, page, limit, totalPages };
}

export async function fetchBatches(
  query: BatchQuery,
  init: RequestInit = {},
): Promise<BatchListResponse> {
  const envelope = await apiFetchEnvelope<Batch[]>(
    `/api/batches?${buildBatchQueryString(query)}`,
    init,
  );
  return toListResponse(envelope, query);
}

export function fetchLatestAvailableBatches(init: RequestInit = {}): Promise<BatchListResponse> {
  return fetchBatches({ available: 'true', sort: 'newest', limit: 6 }, init);
}

export function fetchBatchById(id: string, init: RequestInit = {}): Promise<Batch> {
  return apiFetch<Batch>(`/api/batches/${encodeURIComponent(id)}`, init);
}

