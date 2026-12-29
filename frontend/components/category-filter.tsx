import { ChevronDown, SlidersHorizontal } from 'lucide-react';
import { SERVICE_CATEGORIES } from '@/lib/constants';

interface CategoryFilterProps {
  selectedCategory: string;
  onChange: (category: string) => void;
  disabled?: boolean;
}

export function CategoryFilter({
  selectedCategory,
  onChange,
  disabled = false,
}: CategoryFilterProps) {
  return (
    <div className="flex w-full items-center gap-2 sm:w-auto">
      <label
        htmlFor="category-filter"
        className="hidden shrink-0 items-center gap-1.5 text-xs font-medium text-[#64748B] sm:inline-flex"
      >
        <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
        Filter
      </label>

      <div className="relative w-full sm:w-56">
        <select
          id="category-filter"
          value={selectedCategory}
          onChange={(event) => onChange(event.target.value)}
          disabled={disabled}
          aria-label="Filter requests by category"
          className="h-10 w-full appearance-none rounded-md border border-[#E2E8F0] bg-white pl-3 pr-9 text-sm text-[#172033] transition-colors hover:border-[#CBD5E1] focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20 disabled:cursor-not-allowed disabled:bg-[#F8FAFC] disabled:text-[#94A3B8]"
        >
          <option value="">All Categories</option>
          {SERVICE_CATEGORIES.map((category) => (
            <option key={category} value={category}>
              {category}
            </option>
          ))}
        </select>
        <ChevronDown
          className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64748B]"
          aria-hidden="true"
        />
      </div>
    </div>
  );
}
