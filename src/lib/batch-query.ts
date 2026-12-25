import {
  BATCH_SORT_OPTIONS,
  CROP_CATEGORIES,
  PUBLIC_SORT_OPTIONS,
  type BatchSortOption,
  type CropCategory,
} from '@/lib/constants';
import { DISTRICTS } from '@/lib/districts';
import type { BatchQuery } from '@/types/public';

export const BATCH_PAGE_SIZE = 24;
export const DEFAULT_BATCH_SORT: BatchSortOption = BATCH_SORT_OPTIONS.newest;

export const BATCH_SORT_SELECT_OPTIONS = [
  { value: BATCH_SORT_OPTIONS.newest, label: 'Newest first' },
  ...PUBLIC_SORT_OPTIONS,
] as const;

export interface BatchBrowserState {
  search: string;
  category: CropCategory | '';
  district: string;
  sort: BatchSortOption;
  page: number;
}

export interface NormalizedBatchParams {
  state: BatchBrowserState;
  params: URLSearchParams;
  changed: boolean;
}

function isCropCategory(value: string): value is CropCategory {
  return (CROP_CATEGORIES as readonly string[]).includes(value);
}

function isBatchSort(value: string): value is BatchSortOption {
  return (Object.values(BATCH_SORT_OPTIONS) as readonly string[]).includes(value);
}

export function normalizeBatchParams(rawParams: URLSearchParams): NormalizedBatchParams {
  const search = (rawParams.get('search') ?? '').trim().slice(0, 100);
  const rawCategory = rawParams.get('category') ?? '';
  const rawDistrict = rawParams.get('district') ?? '';
  const rawSort = rawParams.get('sort') ?? '';
  const rawPage = Number(rawParams.get('page') ?? '1');

  const category = isCropCategory(rawCategory) ? rawCategory : '';
  const district = (DISTRICTS as readonly string[]).includes(rawDistrict) ? rawDistrict : '';
  const sort = isBatchSort(rawSort) ? rawSort : DEFAULT_BATCH_SORT;
  const page = Number.isInteger(rawPage) && rawPage > 0 ? Math.min(rawPage, 10000) : 1;

  const params = new URLSearchParams();
  if (search) params.set('search', search);
  if (category) params.set('category', category);
  if (district) params.set('district', district);
  params.set('sort', sort);
  params.set('page', String(page));

  return {
    state: { search, category, district, sort, page },
    params,
    changed: params.toString() !== rawParams.toString(),
  };
}

export function buildBatchUrl(state: BatchBrowserState, pathname = '/batches'): string {
  const normalized = normalizeBatchParams(
    new URLSearchParams(buildBatchStateParams(state).toString()),
  );
  const query = normalized.params.toString();
  return query ? `${pathname}?${query}` : pathname;
}

function buildBatchStateParams(state: BatchBrowserState): URLSearchParams {
  const params = new URLSearchParams();
  if (state.search) params.set('search', state.search);
  if (state.category) params.set('category', state.category);
  if (state.district) params.set('district', state.district);
  params.set('sort', state.sort);
  params.set('page', String(state.page));
  return params;
}

export function toBatchQuery(state: BatchBrowserState, group?: 'homepage' | 'harvest'): BatchQuery {
  return {
    ...(state.search ? { search: state.search } : {}),
    ...(state.category ? { category: state.category } : {}),
    ...(state.district ? { district: state.district } : {}),
    sort: state.sort,
    ...(group ? { group } : {}),
    page: state.page,
    limit: BATCH_PAGE_SIZE,
  };
}

export function isFiltered(state: BatchBrowserState): boolean {
  return Boolean(state.search || state.category || state.district || state.sort !== DEFAULT_BATCH_SORT);
}


