import { BrandLogo } from '@/components/brandLogo';
import { cn } from '@/lib/utils';

import { type ProductTourId, productTourItems } from '../data/productTour.data';
import { ProductTourScreen } from './productTourScreen';
import { ProductTourSidebar } from './productTourSidebar';

interface ProductTourShellProps {
  activeId: ProductTourId;
  onSelect(id: ProductTourId): void;
}

export function ProductTourShell({ activeId, onSelect }: ProductTourShellProps) {
  return (
    <div className="min-w-0 overflow-hidden rounded-2xl border border-border bg-card text-card-foreground shadow-lg shadow-brand/10">
      <div className="flex h-11 items-center gap-1.5 border-b border-border bg-muted/30 px-4">
        <span aria-hidden="true" className="size-2 shrink-0 rounded-full bg-muted-foreground/50" />
        <span aria-hidden="true" className="size-2 shrink-0 rounded-full bg-muted-foreground/35" />
        <span aria-hidden="true" className="size-2 shrink-0 rounded-full bg-muted-foreground/20" />

        <span className="ml-2 min-w-0 truncate text-xs text-muted-foreground">Bom Trato · Demonstração</span>
      </div>

      <div className="xl:grid xl:grid-cols-[11rem_minmax(0,1fr)]">
        <aside className="hidden min-w-0 border-r border-border bg-muted/15 p-3 xl:block">
          <div className="flex h-10 items-center px-2">
            <BrandLogo alt="" className="w-28" />
          </div>

          <div className="mt-4">
            <ProductTourSidebar activeId={activeId} onSelect={onSelect} />
          </div>
        </aside>

        {/* All panels share a grid cell, so the largest sets the natural height at each viewport. */}
        <div
          role="region"
          aria-label="Tela da demonstração"
          className="grid min-w-0 p-3 sm:p-5 xl:p-6"
        >
          {productTourItems.map(({ id }) => (
            <div
              key={id}
              aria-hidden={id !== activeId}
              className={cn(
                'col-start-1 row-start-1 min-w-0 self-start',
                id === activeId ? 'motion-safe:animate-in motion-safe:fade-in motion-safe:duration-200' : 'invisible',
              )}
            >
              <ProductTourScreen activeId={id} />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
