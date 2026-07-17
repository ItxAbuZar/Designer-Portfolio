import { Loader2 } from 'lucide-react';

export default function PortfolioLoading() {
  return (
    <div className="py-20 md:py-28 min-h-[60vh] flex flex-col items-center justify-center">
      <Loader2 className="w-10 h-10 animate-spin text-accent mb-6" />
      <div className="space-y-4 w-full max-w-7xl px-6 lg:px-8">
        <div className="h-10 w-48 bg-secondary/50 rounded-md animate-pulse mx-auto mb-10" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="bg-card border border-border rounded-card overflow-hidden">
              <div className="aspect-[4/3] bg-secondary/50 animate-pulse" />
              <div className="p-5 space-y-3">
                <div className="h-4 w-20 bg-secondary/50 animate-pulse rounded" />
                <div className="h-6 w-3/4 bg-secondary/50 animate-pulse rounded" />
                <div className="h-4 w-full bg-secondary/50 animate-pulse rounded" />
                <div className="h-4 w-5/6 bg-secondary/50 animate-pulse rounded" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
