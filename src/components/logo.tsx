import Image from 'next/image';
import { cn } from '@/lib/utils';
import placeholderImages from '@/app/lib/placeholder-images.json';

export function Logo({ className }: { className?: string }) {
  const { logo } = placeholderImages;
  return (
    <div className={cn("flex items-center justify-center", className)}>
      <Image
        src={logo.src}
        alt="VEDRO Logo"
        width={logo.width}
        height={logo.height}
        className="h-16 w-16"
        data-ai-hint={logo.hint}
      />
    </div>
  );
}
