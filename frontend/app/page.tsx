import { Header } from '@/components/header';
import { QuoteWorkspace } from '@/components/quote-workspace';

export default function HomePage() {
  return (
    <div className="flex min-h-screen flex-col bg-[#F6F8FB]">
      <Header />

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
        <div className="mb-8 max-w-2xl">
          <h1 className="text-2xl font-semibold tracking-tight text-[#172033] sm:text-3xl">
            Request a Quote
          </h1>
          <p className="mt-2 text-sm leading-6 text-[#64748B] sm:text-[15px]">
            Describe your business service requirement and budget in AED to collect competitive
            quotes from verified UAE providers.
          </p>
        </div>

        <QuoteWorkspace />
      </main>

      <footer className="border-t border-[#E2E8F0] bg-white">
        <div className="mx-auto flex w-full max-w-6xl flex-col gap-2 px-4 py-5 text-xs text-[#64748B] sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <span>GetMyServ &middot; Request a Quote</span>
          <span>UAE B2B Corporate Services Marketplace</span>
        </div>
      </footer>
    </div>
  );
}
