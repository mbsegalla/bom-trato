import { cn } from '@/lib/utils';

import { type ProductTourId, productTourItems } from '../data/productTour.data';

interface ProductTourSidebarProps {
  activeId: ProductTourId;
  onSelect(id: ProductTourId): void;
}

export function ProductTourSidebar({ activeId, onSelect }: ProductTourSidebarProps) {
  return (
    <nav aria-label="Menu da demonstração">
      <ul className="space-y-1">
        {productTourItems.map(({ id, label, icon: Icon }) => {
          const active = id === activeId;

          return (
            <li key={id}>
              <button
                type="button"
                aria-pressed={active}
                aria-controls="product-tour-panel"
                onClick={() => onSelect(id)}
                className={cn(
                  'grid min-h-10 w-full cursor-pointer grid-cols-[1rem_minmax(0,1fr)] items-center gap-2 rounded-lg px-2.5 py-2 text-left text-xs motion-safe:transition-colors focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring',
                  active
                    ? 'bg-secondary font-medium text-secondary-foreground'
                    : 'text-muted-foreground hover:bg-muted hover:text-foreground',
                )}
              >
                <Icon aria-hidden="true" className="size-4 shrink-0" strokeWidth={1.7} />

                <span className="leading-snug">{label}</span>
              </button>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
