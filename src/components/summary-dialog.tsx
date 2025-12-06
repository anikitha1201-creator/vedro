'use client';

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Skeleton } from './ui/skeleton';

type SummaryDialogProps = {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  summary: string;
  isLoading: boolean;
};

export function SummaryDialog({
  isOpen,
  onOpenChange,
  summary,
  isLoading,
}: SummaryDialogProps) {
  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="font-headline">A Reflection on Your Journey</DialogTitle>
          <DialogDescription>
            VEDRO has summarized the key themes from your timeline.
          </DialogDescription>
        </DialogHeader>
        <div className="mt-4 space-y-4 font-body text-foreground/80">
          {isLoading ? (
            <div className="space-y-2">
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-5/6" />
              <Skeleton className="h-4 w-3/4" />
            </div>
          ) : (
            <p className="italic leading-relaxed whitespace-pre-wrap">{summary}</p>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
