'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { RefreshCw, X } from 'lucide-react';
import { CategoryFilter } from '@/components/category-filter';
import { RequestForm } from '@/components/request-form';
import { RequestList } from '@/components/request-list';
import { ApiClientError, fetchRequests } from '@/lib/api';
import type { QuoteRequest } from '@/types/request';

export function QuoteWorkspace() {
  const [requests, setRequests] = useState<QuoteRequest[]>([]);
  const [selectedCategory, setSelectedCategory] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const abortControllerRef = useRef<AbortController | null>(null);

  const loadRequests = useCallback(async (category: string, options?: { silent?: boolean }) => {
    abortControllerRef.current?.abort();
    const controller = new AbortController();
    abortControllerRef.current = controller;

    if (options?.silent) {
      setIsRefreshing(true);
    } else {
      setIsLoading(true);
    }
    setErrorMessage(null);

    try {
      const data = await fetchRequests(category || undefined, controller.signal);
      if (abortControllerRef.current === controller) {
        setRequests(data);
      }
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') {
        return;
      }
      if (abortControllerRef.current === controller) {
        const message =
          error instanceof ApiClientError
            ? error.message
            : 'Unable to load requests right now. Please try again.';
        setErrorMessage(message);
      }
    } finally {
      if (abortControllerRef.current === controller) {
        setIsLoading(false);
        setIsRefreshing(false);
      }
    }
  }, []);

  useEffect(() => {
    void loadRequests(selectedCategory);
    return () => {
      abortControllerRef.current?.abort();
    };
  }, [selectedCategory, loadRequests]);

  const handleRequestCreated = useCallback(async () => {
    await loadRequests(selectedCategory, { silent: true });
  }, [loadRequests, selectedCategory]);

  const handleResetFilter = useCallback(() => {
    setSelectedCategory('');
  }, []);

  const countLabel = requests.length === 1 ? '1 request' : `${requests.length} requests`;

  return (
    <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
      <div className="lg:sticky lg:top-8 lg:col-span-5">
        <RequestForm
          onCreated={handleRequestCreated}
          activeCategoryFilter={selectedCategory}
          onShowAllCategories={handleResetFilter}
        />
      </div>

      <section aria-labelledby="requests-list-heading" className="min-w-0 lg:col-span-7">
        <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-baseline gap-2.5">
            <h2
              id="requests-list-heading"
              className="text-base font-semibold tracking-tight text-[#172033]"
            >
              Open requests
            </h2>
            {!isLoading && !errorMessage ? (
              <span className="text-xs font-medium tabular-nums text-[#64748B]">{countLabel}</span>
            ) : null}
          </div>

          <div className="flex items-center gap-2">
            <CategoryFilter
              selectedCategory={selectedCategory}
              onChange={setSelectedCategory}
              disabled={isLoading && requests.length === 0}
            />

            <button
              type="button"
              onClick={() => void loadRequests(selectedCategory, { silent: requests.length > 0 })}
              disabled={isLoading || isRefreshing}
              aria-label="Refresh requests"
              title="Refresh requests"
              className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-md border border-[#E2E8F0] bg-white text-[#64748B] transition-colors hover:border-[#CBD5E1] hover:text-[#172033] disabled:cursor-not-allowed disabled:opacity-60"
            >
              <RefreshCw
                className={`h-4 w-4 ${isRefreshing ? 'animate-spin' : ''}`}
                aria-hidden="true"
              />
            </button>
          </div>
        </div>

        {selectedCategory ? (
          <div className="mb-3 flex items-center justify-between text-xs text-[#64748B]">
            <span>
              Showing results for{' '}
              <strong className="font-medium text-[#172033]">{selectedCategory}</strong>
            </span>
            <button
              type="button"
              onClick={handleResetFilter}
              className="inline-flex items-center gap-1 font-medium text-[#2563EB] hover:text-[#1D4ED8]"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
              Clear filter
            </button>
          </div>
        ) : null}

        <RequestList
          requests={requests}
          isLoading={isLoading}
          errorMessage={errorMessage}
          selectedCategory={selectedCategory}
          onRetry={() => void loadRequests(selectedCategory)}
          onResetFilter={handleResetFilter}
        />
      </section>
    </div>
  );
}
