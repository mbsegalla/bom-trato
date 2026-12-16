'use client';

import { ArrowLeftRight } from 'lucide-react';
import { type ReactNode, useEffect, useId, useRef, useState } from 'react';

import { cn } from '@/lib/utils';

interface ResponsiveTableProps {
  label: string;
  children: ReactNode;
  refreshing?: boolean;
}

export function ResponsiveTable({ label, children, refreshing = false }: ResponsiveTableProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const hintId = useId();
  const [overflowing, setOverflowing] = useState(false);

  useEffect(() => {
    const container = scrollRef.current;

    if (!container) return;

    const observer = new ResizeObserver(() => {
      setOverflowing(container.scrollWidth > container.clientWidth + 1);
    });

    observer.observe(container);

    const table = container.querySelector('table');

    if (table) observer.observe(table);

    return () => observer.disconnect();
  }, []);

  return (
    <div className="w-full max-w-full min-w-0">
      {overflowing && (
        <p
          id={hintId}
          className="flex items-center gap-2 border-b border-border px-3 py-2 text-xs text-muted-foreground"
        >
          <ArrowLeftRight aria-hidden="true" className="size-3.5 shrink-0" />
          Deslize a tabela ou use as setas do teclado para ver mais colunas.
        </p>
      )}

      <div
        ref={scrollRef}
        role="region"
        aria-label={`Tabela de ${label.toLowerCase()}`}
        aria-describedby={overflowing ? hintId : undefined}
        aria-busy={refreshing || undefined}
        tabIndex={overflowing ? 0 : undefined}
        className={cn(
          'relative w-full max-w-full min-w-0 overflow-x-auto overscroll-x-contain focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring',
          refreshing && 'opacity-60 motion-safe:transition-opacity',
        )}
      >
        {children}
      </div>
    </div>
  );
}
