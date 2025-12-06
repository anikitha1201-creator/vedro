import { BookMarked } from 'lucide-react';
import { cn } from '@/lib/utils';

export function Logo({ className }: { className?: string }) {
  return (
    <div className={cn("flex items-center gap-3 text-center", className)}>
      <div className="flex flex-col items-center">
        <span className="text-3xl font-bold tracking-wider text-primary">
          VEDRO
        </span>
        <span className="text-xs font-light tracking-[0.2em] text-muted-foreground">
          YOUR STUDY TUTOR
        </span>
      </div>
    </div>
  );
}
