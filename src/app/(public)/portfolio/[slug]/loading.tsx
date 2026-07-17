import { Loader2 } from 'lucide-react';

export default function ProjectDetailLoading() {
  return (
    <div className="py-20 md:py-28 min-h-[80vh] flex flex-col items-center justify-center text-center px-6">
      <Loader2 className="w-12 h-12 animate-spin text-accent mb-6" />
      <h2 className="text-2xl font-display font-bold text-foreground animate-pulse">Loading Case Study…</h2>
      <p className="text-muted-foreground mt-2">Preparing project details and gallery.</p>
    </div>
  );
}
