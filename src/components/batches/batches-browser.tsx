'use client';

import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import { Search, SlidersHorizontal } from 'lucide-react';

import { BatchCard } from '@/components/batches/batch-card';
import { BatchGridSkeleton } from '@/components/shared/batch-grid-skeleton';
import { EmptyState } from '@/components/shared/empty-state';
import { ErrorState } from '@/components/shared/error-state';
import { Pagination } from '@/components/shared/pagination';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import {
  BATCH_PAGE_SIZE,
  BATCH_SORT_SELECT_OPTIONS,
  DEFAULT_BATCH_SORT,
  buildBatchUrl,
  isFiltered,
  normalizeBatchParams,
  toBatchQuery,
  type BatchBrowserState,
} from '@/lib/batch-query';
import { CROP_CATEGORIES } from '@/lib/constants';
import { DISTRICTS } from '@/lib/districts';
import { formatNumber } from '@/lib/format';
import { fetchBatches } from '@/lib/public-api';
import type { BatchListResponse } from '@/types/public';

type LoadState =
  | { status: 'loading' }
  | { status: 'ready'; result: BatchListResponse }
  | { status: 'error'; message: string };

const filterInputClass =
  'h-11 w-full rounded-control border border-line bg-surface px-3 text-sm text-ink placeholder:text-muted/70 focus:border-brand-primary focus:outline-none focus:ring-2 focus:ring-brand-primary/25';

interface BatchesBrowserProps {
  group?: 'homepage' | 'harvest';
}

export function BatchesBrowser({ group }: BatchesBrowserProps = {}) {
  const pathname = usePathname();
  const router = useRouter();
  const searchParams = useSearchParams();
  const rawQuery = searchParams.toString();

  const normalized = useMemo(
    () => normalizeBatchParams(new URLSearchParams(rawQuery)),
    [rawQuery],
  );
  const state = normalized.state;
  const query = useMemo(() => toBatchQuery(state, group), [state, group]);

  const [searchInput, setSearchInput] = useState(state.search);
  const [loadState, setLoadState] = useState<LoadState>({ status: 'loading' });
  const [retryCount, setRetryCount] = useState(0);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const updateState = useCallback(
    (patch: Partial<BatchBrowserState>, resetPage = true) => {
      const nextState = { ...state, ...patch };
      if (resetPage) {
        nextState.page = 1;
      }
      router.push(buildBatchUrl(nextState, pathname), { scroll: false });
    },
    [pathname, router, state],
  );

  useEffect(() => {
    setSearchInput(state.search);
  }, [state.search]);

  useEffect(() => {
    if (normalized.changed) {
      router.replace(buildBatchUrl(state, pathname), { scroll: false });
    }
  }, [normalized.changed, pathname, router, state]);

  useEffect(() => {
    const trimmed = searchInput.trim();
    if (trimmed === state.search) {
      return;
    }

    debounceRef.current = setTimeout(() => {
      updateState({ search: trimmed });
    }, 400);

    return () => {
      if (debounceRef.current) {
        clearTimeout(debounceRef.current);
        debounceRef.current = null;
      }
    };
  }, [searchInput, state.search, updateState]);

  useEffect(() => {
    const controller = new AbortController();
    setLoadState({ status: 'loading' });

    fetchBatches(query, { signal: controller.signal })
      .then((result) => {
        if (controller.signal.aborted) {
          return;
        }
        if (result.totalPages > 0 && state.page > result.totalPages) {
          router.replace(
            buildBatchUrl({ ...state, page: result.totalPages }, pathname),
            { scroll: false },
          );
          return;
        }
        setLoadState({ status: 'ready', result });
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted || (error instanceof Error && error.name === 'AbortError')) {
          return;
        }
        setLoadState({
          status: 'error',
          message: 'We could not load the harvest batches. Please try again.',
        });
      });

    return () => controller.abort();
  }, [pathname, query, retryCount, router, state]);

  const handleSearchSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (debounceRef.current) {
      clearTimeout(debounceRef.current);
      debounceRef.current = null;
    }
    updateState({ search: searchInput.trim() });
  };

  const clearFilters = () => {
    if (debounceRef.current) {
      clearTimeout(debounceRef.current);
      debounceRef.current = null;
    }
    setSearchInput('');
    updateState(
      {
        search: '',
        category: '',
        district: '',
        sort: DEFAULT_BATCH_SORT,
        page: 1,
      },
      false,
    );
  };

  const activeFilters: { key: string; label: string; onRemove: () => void }[] = [];
  if (state.search) {
    activeFilters.push({
      key: 'search',
      label: `Search: ${state.search}`,
      onRemove: () => updateState({ search: '' }),
    });
  }
  if (state.category) {
    activeFilters.push({
      key: 'category',
      label: `Category: ${state.category}`,
      onRemove: () => updateState({ category: '' }),
    });
  }
  if (state.district) {
    activeFilters.push({
      key: 'district',
      label: `District: ${state.district}`,
      onRemove: () => updateState({ district: '' }),
    });
  }
  if (state.sort !== DEFAULT_BATCH_SORT) {
    activeFilters.push({
      key: 'sort',
      label: `Sort: ${BATCH_SORT_SELECT_OPTIONS.find((option) => option.value === state.sort)?.label ?? state.sort}`,
      onRemove: () => updateState({ sort: DEFAULT_BATCH_SORT }),
    });
  }

  const readyResult = loadState.status === 'ready' ? loadState.result : undefined;

  return (
    <div className="public-container section-spacing">
      <section className="overflow-hidden rounded-[2rem] border border-line bg-surface shadow-soft" aria-labelledby="harvest-batches-heading">
        <div className="grid items-stretch gap-0 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)]">
          <div className="flex flex-col justify-center px-6 py-8 sm:px-8 sm:py-10 lg:px-10 lg:py-12">
            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-brand-primary">Harvest marketplace</p>
            <h1 id="harvest-batches-heading" className="mt-4 font-display text-4xl font-bold tracking-tight text-brand-deep sm:text-5xl">
              Harvest Batches
            </h1>
            <p className="mt-5 max-w-2xl text-base leading-relaxed text-muted sm:text-lg">
              Browse real open batches from verified farmer groups. Search and filters run on the server so results stay accurate.
            </p>
            <div className="mt-6 flex flex-wrap gap-2.5" aria-label="Marketplace highlights">
              {['Verified farmer groups', 'Server-side search', 'Pre-order in kg'].map((chip) => (
                <span key={chip} className="inline-flex items-center rounded-full border border-brand-primary/15 bg-section-green px-3 py-1.5 text-xs font-semibold text-brand-deep">
                  {chip}
                </span>
              ))}
            </div>
            <p className="mt-6 text-sm text-muted">Use the search and filters below to find the right harvest batch.</p>
          </div>

          <div className="relative min-h-[280px] bg-[#EEF7F8] p-3 sm:min-h-[360px] sm:p-4 lg:min-h-full">
            <div className="relative h-full min-h-[256px] overflow-hidden rounded-[1.5rem] border border-line/70 shadow-soft sm:min-h-[328px]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="https://images.unsplash.com/photo-1464226184884-fa280b87c399?auto=format&fit=crop&w=1600&q=80"
                alt="Fresh vegetables and produce arranged in wooden crates at a farm market"
                className="absolute inset-0 h-full w-full object-cover object-center"
                loading="eager"
                decoding="async"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#073B4C]/28 via-transparent to-transparent" aria-hidden="true" />
              <div className="absolute bottom-4 left-4 right-4 sm:bottom-5 sm:left-5 sm:right-auto sm:max-w-[20rem]">
                <div className="rounded-2xl border border-white/15 bg-[rgba(7,59,76,0.82)] px-4 py-3.5 shadow-[0_10px_28px_rgba(7,59,76,0.22)]">
                  <p className="font-sans text-sm font-medium leading-relaxed text-[#FAF8F3]">
                    Fresh produce, clearly listed. Compare harvests by crop, district, and availability.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <Card className="mt-8 p-5 sm:p-6">
        <form onSubmit={handleSearchSubmit} className="grid gap-5 md:grid-cols-12">
          <div className="space-y-1.5 md:col-span-5">
            <label htmlFor="batch-search" className="text-sm font-medium text-ink">
              Search by title or crop name
            </label>
            <div className="flex gap-2">
              <input
                id="batch-search"
                type="search"
                maxLength={100}
                value={searchInput}
                onChange={(event) => setSearchInput(event.target.value)}
                placeholder="e.g. Himsagar Mango"
                className={filterInputClass}
                aria-describedby="batch-search-hint"
              />
              <Button type="submit" className="shrink-0 px-4" aria-label="Submit harvest search">
                <Search className="h-4 w-4" aria-hidden="true" />
                <span className="hidden sm:inline">Search</span>
              </Button>
            </div>
            <p id="batch-search-hint" className="text-xs text-muted">
              Search updates after a short pause or when you press Search.
            </p>
          </div>

          <div className="space-y-1.5 md:col-span-3">
            <label htmlFor="batch-category" className="text-sm font-medium text-ink">
              Category
            </label>
            <select
              id="batch-category"
              value={state.category}
              onChange={(event) => updateState({ category: event.target.value as BatchBrowserState['category'] })}
              className={filterInputClass}
            >
              <option value="">All categories</option>
              {CROP_CATEGORIES.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5 md:col-span-2">
            <label htmlFor="batch-district" className="text-sm font-medium text-ink">
              District
            </label>
            <select
              id="batch-district"
              value={state.district}
              onChange={(event) => updateState({ district: event.target.value })}
              className={filterInputClass}
            >
              <option value="">All districts</option>
              {DISTRICTS.map((district) => (
                <option key={district} value={district}>
                  {district}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5 md:col-span-2">
            <label htmlFor="batch-sort" className="text-sm font-medium text-ink">
              Sort by
            </label>
            <select
              id="batch-sort"
              value={state.sort}
              onChange={(event) => updateState({ sort: event.target.value as BatchBrowserState['sort'] })}
              className={filterInputClass}
            >
              {BATCH_SORT_SELECT_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
        </form>

        {activeFilters.length > 0 && (
          <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-line pt-4">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-muted">
              <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
              Active filters
            </span>
            {activeFilters.map((filter) => (
              <button
                key={filter.key}
                type="button"
                onClick={filter.onRemove}
                aria-label={`Remove ${filter.label} filter`}
                className="inline-flex items-center gap-1.5 rounded-full bg-section-green px-3 py-1.5 text-xs font-medium text-brand-deep hover:bg-line"
              >
                {filter.label}
                <span aria-hidden="true">Ã—</span>
              </button>
            ))}
            <button
              type="button"
              onClick={clearFilters}
              className="text-xs font-semibold text-brand-primary underline underline-offset-4"
            >
              Clear all
            </button>
          </div>
        )}
      </Card>

      <div className="mt-8 flex items-center justify-between gap-4" aria-live="polite">
        <p className="text-sm text-muted">
          {readyResult
            ? `${formatNumber(readyResult.total)} batch${readyResult.total === 1 ? '' : 'es'} found Â· Page ${readyResult.page} of ${Math.max(readyResult.totalPages, 1)}`
            : loadState.status === 'error'
              ? 'Harvest batches are unavailable right now.'
              : 'Loading harvest batchesâ€¦'}
        </p>
        <p className="hidden text-sm text-muted sm:block">{BATCH_PAGE_SIZE} per page</p>
      </div>

      <div className="mt-6">
        {loadState.status === 'loading' && <BatchGridSkeleton count={BATCH_PAGE_SIZE} className="grid-cols-2 gap-4 sm:gap-5 md:grid-cols-3 lg:grid-cols-6" />}

        {loadState.status === 'error' && (
          <ErrorState
            message={loadState.message}
            onRetry={() => setRetryCount((count) => count + 1)}
          />
        )}

        {readyResult && readyResult.data.length === 0 && (
          <EmptyState
            title={isFiltered(state) ? 'No batches match these filters' : 'No open harvests yet'}
            description={
              isFiltered(state)
                ? 'Try a wider search or clear the filters to see every open harvest.'
                : 'Farmers are preparing the next harvest. Please check back soon.'
            }
            action={
              isFiltered(state) ? (
                <Button type="button" onClick={clearFilters}>
                  Clear Filters
                </Button>
              ) : (
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() => setRetryCount((count) => count + 1)}
                >
                  Refresh
                </Button>
              )
            }
          />
        )}

        {readyResult && readyResult.data.length > 0 && (
          <>
            <div className="grid grid-cols-2 gap-4 sm:gap-5 md:grid-cols-3 lg:grid-cols-6">
              {readyResult.data.map((batch) => (
                <BatchCard key={batch.id} batch={batch} />
              ))}
            </div>
            <Pagination
              currentPage={readyResult.page}
              totalPages={readyResult.totalPages}
              onPageChange={(page) => updateState({ page }, false)}
            />
          </>
        )}
      </div>
    </div>
  );
}


