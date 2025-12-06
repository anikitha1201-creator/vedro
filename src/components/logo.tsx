import { BookMarked } from 'lucide-react';
import { cn } from '@/lib/utils';

export function Logo({ className }: { className?: string }) {
  return (
    <div className={cn("flex items-center gap-2", className)}>
      <BookMarked className="h-7 w-7 text-primary" />
      <span className="text-2xl font-headline font-semibold text-foreground tracking-tight">
        Personal Historian
      </span>
    </div>
  );
}
