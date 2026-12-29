interface LoadingStateProps {
  count?: number;
}

export function LoadingState({ count = 4 }: LoadingStateProps) {
  return (
    <div className="space-y-3" aria-busy="true" aria-label="Loading service requests">
      {Array.from({ length: count }).map((_, index) => (
        <div key={index} className="rounded-lg border border-[#E2E8F0] bg-white p-5">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
            <div className="h-5 w-3/5 animate-pulse rounded bg-[#E2E8F0]" />
            <div className="h-5 w-28 animate-pulse rounded bg-[#E2E8F0]" />
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-4">
            <div className="h-4 w-28 animate-pulse rounded bg-[#F1F5F9]" />
            <div className="h-4 w-20 animate-pulse rounded bg-[#F1F5F9]" />
            <div className="h-4 w-24 animate-pulse rounded bg-[#F1F5F9]" />
          </div>

          <div className="mt-4 border-t border-[#F1F5F9] pt-3">
            <div className="h-4 w-32 animate-pulse rounded bg-[#F1F5F9]" />
          </div>
        </div>
      ))}
    </div>
  );
}
