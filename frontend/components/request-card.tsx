import { Calendar, MapPin, MessageSquare, Tag } from 'lucide-react';
import { formatBudgetAed, formatRequestDate } from '@/lib/validation';
import type { QuoteRequest } from '@/types/request';

interface RequestCardProps {
  request: QuoteRequest;
}

export function RequestCard({ request }: RequestCardProps) {
  const hasQuotes = request.quoteCount > 0;
  const quoteLabel =
    request.quoteCount === 0
      ? 'No quotes yet'
      : request.quoteCount === 1
        ? '1 quote received'
        : `${request.quoteCount} quotes received`;

  const createdDate = formatRequestDate(request.createdAt);

  return (
    <article className="rounded-lg border border-[#E2E8F0] bg-white p-5 transition-colors hover:border-[#CBD5E1]">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between sm:gap-6">
        <h3 className="min-w-0 break-words text-[15px] font-semibold leading-6 text-[#172033]">
          {request.title}
        </h3>
        <div className="shrink-0 text-left sm:text-right">
          <p className="text-[15px] font-semibold tabular-nums text-[#172033]">
            {formatBudgetAed(request.budget)}
          </p>
        </div>
      </div>

      <dl className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-[#64748B]">
        <div className="inline-flex items-center gap-1.5">
          <Tag className="h-3.5 w-3.5 shrink-0 text-[#94A3B8]" aria-hidden="true" />
          <dt className="sr-only">Category</dt>
          <dd className="font-medium text-[#475569]">{request.category}</dd>
        </div>

        <div className="inline-flex items-center gap-1.5">
          <MapPin className="h-3.5 w-3.5 shrink-0 text-[#94A3B8]" aria-hidden="true" />
          <dt className="sr-only">City</dt>
          <dd>{request.city}</dd>
        </div>

        {createdDate ? (
          <div className="inline-flex items-center gap-1.5">
            <Calendar className="h-3.5 w-3.5 shrink-0 text-[#94A3B8]" aria-hidden="true" />
            <dt className="sr-only">Created</dt>
            <dd>{createdDate}</dd>
          </div>
        ) : null}
      </dl>

      <div className="mt-4 flex items-center justify-between border-t border-[#F1F5F9] pt-3">
        <div
          className={`inline-flex items-center gap-1.5 text-xs font-medium ${
            hasQuotes ? 'text-[#16A34A]' : 'text-[#64748B]'
          }`}
        >
          <MessageSquare
            className={`h-3.5 w-3.5 shrink-0 ${hasQuotes ? 'text-[#16A34A]' : 'text-[#94A3B8]'}`}
            aria-hidden="true"
          />
          <span>{quoteLabel}</span>
        </div>

        <span
          className={`text-[11px] font-medium ${hasQuotes ? 'text-[#15803D]' : 'text-[#64748B]'}`}
        >
          {hasQuotes ? 'Active responses' : 'Awaiting quotes'}
        </span>
      </div>
    </article>
  );
}
