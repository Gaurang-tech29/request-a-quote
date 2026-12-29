import { Inbox } from 'lucide-react';

interface EmptyStateProps {
  selectedCategory: string;
  onResetFilter: () => void;
}

export function EmptyState({ selectedCategory, onResetFilter }: EmptyStateProps) {
  const isFiltered = selectedCategory.length > 0;

  return (
    <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-[#CBD5E1] bg-white px-6 py-12 text-center">
      <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#F1F5F9] text-[#64748B]">
        <Inbox className="h-5 w-5" aria-hidden="true" />
      </div>

      <h3 className="mt-4 text-sm font-semibold text-[#172033]">
        {isFiltered ? `No requests in ${selectedCategory}` : 'No requests yet'}
      </h3>

      <p className="mt-1.5 max-w-sm text-sm leading-5 text-[#64748B]">
        {isFiltered
          ? 'There are currently no service requests matching this category. Reset the filter to view all open requests.'
          : 'Submit your first business service request using the form to start collecting quotes.'}
      </p>

      {isFiltered ? (
        <button
          type="button"
          onClick={onResetFilter}
          className="mt-5 inline-flex h-9 items-center justify-center rounded-md border border-[#E2E8F0] bg-white px-4 text-sm font-medium text-[#172033] transition-colors hover:bg-[#F8FAFC]"
        >
          Show all categories
        </button>
      ) : null}
    </div>
  );
}
