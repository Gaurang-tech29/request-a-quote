import { FileText } from 'lucide-react';

export function Header() {
  return (
    <header className="border-b border-[#E2E8F0] bg-white">
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-md bg-[#2563EB] text-white">
            <FileText className="h-4 w-4" aria-hidden="true" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-[15px] font-semibold tracking-tight text-[#172033]">
              GetMyServ
            </span>
            <span className="hidden text-xs font-medium text-[#64748B] sm:inline">Quote Desk</span>
          </div>
        </div>

        <span className="text-xs font-medium text-[#64748B]">UAE &middot; AED</span>
      </div>
    </header>
  );
}
