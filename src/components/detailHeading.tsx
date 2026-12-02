import type { ReactNode } from 'react';

interface DetailHeadingProps {
  title: string;
  status: ReactNode;
  children: ReactNode;
}

export function DetailHeading({ title, status, children }: DetailHeadingProps) {
  return (
    <div className="min-w-0 flex-1">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
        <h1 className="font-heading text-2xl font-semibold tracking-tight wrap-anywhere sm:text-3xl">{title}</h1>

        {status}
      </div>

      <p className="mt-2 text-sm leading-relaxed wrap-break-word text-muted-foreground">{children}</p>
    </div>
  );
}
