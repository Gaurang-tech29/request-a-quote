import { AlertCircle } from 'lucide-react';
import { EmptyState } from '@/components/empty-state';
import { LoadingState } from '@/components/loading-state';
import { RequestCard } from '@/components/request-card';
import type { QuoteRequest } from '@/types/request';

interface RequestListProps {
  requests: QuoteRequest[];
  isLoading: boolean;
  errorMessage: string | null;
  selectedCategory: string;
  onRetry: () => void;
  onResetFilter: () => void;
}

export function RequestList({
  requests,
  isLoading,
  errorMessage,
  selectedCategory,
  onRetry,
  onResetFilter,
}: RequestListProps) {
  if (isLoading) {
    return <LoadingState count={4} />;
  }

  if (errorMessage) {
    return (
      <div
        role="alert"
        className="flex flex-col items-start gap-3 rounded-lg border border-[#FECACA] bg-[#FEF2F2] p-5 sm:flex-row sm:items-center sm:justify-between"
      >
        <div className="flex items-start gap-3">
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-[#DC2626]" aria-hidden="true" />
          <div>
            <p className="text-sm font-medium text-[#991B1B]">Could not load requests</p>
            <p className="mt-0.5 text-sm text-[#B91C1C]">{errorMessage}</p>
          </div>
        </div>
        <button
          type="button"
          onClick={onRetry}
          className="inline-flex h-9 shrink-0 items-center justify-center rounded-md border border-[#FCA5A5] bg-white px-3.5 text-sm font-medium text-[#991B1B] transition-colors hover:bg-[#FEF2F2]"
        >
          Try again
        </button>
      </div>
    );
  }

  if (requests.length === 0) {
    return <EmptyState selectedCategory={selectedCategory} onResetFilter={onResetFilter} />;
  }

  return (
    <div className="space-y-3">
      {requests.map((request) => (
        <RequestCard key={request.id} request={request} />
      ))}
    </div>
  );
}
