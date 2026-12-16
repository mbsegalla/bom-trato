'use client';

import { ArrowRight } from 'lucide-react';
import { type KeyboardEvent, useEffect, useRef, useState } from 'react';

import { cn } from '@/lib/utils';

import { ProductTourShell } from './components/productTourShell';
import { type ProductTourId, productTourItems } from './data/productTour.data';

export function ProductTour() {
  const [activeId, setActiveId] = useState<ProductTourId>('overview');
  const tabListRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const tabList = tabListRef.current;
    const activeTab = tabList?.querySelector<HTMLButtonElement>('[aria-selected="true"]');

    if (!tabList || !activeTab) return;

    const track = tabList.getBoundingClientRect();
    const tab = activeTab.getBoundingClientRect();
    const left = tab.left - track.left - 4;
    const right = tab.right - track.right + 4;

    // Keep the selected tab visible without scrolling the marketing page.
    if (left < 0 || right > 0) {
      tabList.scrollBy({ left: left < 0 ? left : right, behavior: 'instant' });
    }
  }, [activeId]);

  function handleTabKeyDown(event: KeyboardEvent<HTMLButtonElement>, id: ProductTourId): void {
    const index = productTourItems.findIndex((item) => item.id === id);
    const count = productTourItems.length;
    let nextIndex: number;

    switch (event.key) {
      case 'ArrowRight':
        nextIndex = (index + 1) % count;
        break;
      case 'ArrowLeft':
        nextIndex = (index - 1 + count) % count;
        break;
      case 'Home':
        nextIndex = 0;
        break;
      case 'End':
        nextIndex = count - 1;
        break;
      default:
        return;
    }

    event.preventDefault();
    const nextId = productTourItems[nextIndex].id;

    setActiveId(nextId);
    tabListRef.current?.querySelector<HTMLButtonElement>(`#product-tour-tab-${nextId}`)?.focus({ preventScroll: true });
  }

  return (
    <section
      id="product-tour"
      aria-labelledby="product-tour-title"
      className="scroll-mt-24 px-4 py-12 sm:px-6 sm:py-16 lg:px-10"
    >
      <div className="mx-auto max-w-7xl min-w-0">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold tracking-widest text-primary uppercase">Veja o Bom Trato por dentro</p>

          <h2
            id="product-tour-title"
            className="mt-4 font-heading text-3xl leading-tight font-semibold tracking-tight sm:text-4xl"
          >
            Conheça o sistema na prática.
          </h2>

          <p className="mt-5 leading-relaxed text-muted-foreground">
            Escolha uma área e veja como o Bom Trato conecta seu trabalho, do primeiro contato ao recebimento.
          </p>
        </div>

        <div className="mt-6 min-w-0 rounded-xl border border-border bg-muted/30 sm:mt-8">
          <div
            ref={tabListRef}
            role="tablist"
            aria-label="Áreas do Bom Trato"
            className="flex min-w-0 gap-1 overflow-x-auto overscroll-x-contain p-1 lg:flex-wrap"
          >
            {productTourItems.map(({ id, label }) => (
              <button
                key={id}
                type="button"
                id={`product-tour-tab-${id}`}
                role="tab"
                aria-controls="product-tour-panel"
                aria-selected={activeId === id}
                tabIndex={activeId === id ? 0 : -1}
                onKeyDown={(event) => handleTabKeyDown(event, id)}
                onClick={() => setActiveId(id)}
                className={cn(
                  'min-h-11 shrink-0 cursor-pointer rounded-lg px-3 py-2 text-xs font-medium whitespace-nowrap focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring motion-safe:transition-colors sm:text-sm',
                  activeId === id
                    ? 'bg-primary text-primary-foreground'
                    : 'text-muted-foreground hover:bg-card hover:text-foreground',
                )}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <p className="mt-2 text-xs text-muted-foreground lg:hidden">Deslize as abas para explorar todas as áreas.</p>

        <div
          id="product-tour-panel"
          role="tabpanel"
          aria-labelledby={`product-tour-tab-${activeId}`}
          tabIndex={0}
          className="mt-6 grid min-w-0 gap-6 rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring sm:mt-8 lg:grid-cols-[minmax(0,0.65fr)_minmax(0,1.35fr)] lg:items-center lg:gap-8"
        >
          <div className="min-w-0">
            <div className="grid min-w-0">
              {productTourItems.map((item) => (
                <div
                  key={item.id}
                  aria-hidden={item.id !== activeId}
                  className={cn(
                    'col-start-1 row-start-1 min-w-0 self-start',
                    item.id === activeId
                      ? 'motion-safe:animate-in motion-safe:duration-200 motion-safe:fade-in'
                      : 'invisible',
                  )}
                >
                  <p className="text-xs font-semibold tracking-widest text-primary uppercase">{item.eyebrow}</p>

                  <h3 className="mt-3 font-heading text-2xl font-semibold tracking-tight sm:text-3xl">{item.title}</h3>

                  <p className="mt-3 leading-relaxed text-muted-foreground">{item.description}</p>
                </div>
              ))}
            </div>

            <a
              href="#pricing"
              className="mt-4 inline-flex min-h-11 items-center gap-2 rounded-sm text-sm font-semibold text-primary hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
            >
              Conhecer os planos
              <ArrowRight aria-hidden="true" className="size-4" />
            </a>
          </div>

          <div className="min-w-0">
            <ProductTourShell activeId={activeId} onSelect={setActiveId} />

            <p className="mt-3 text-center text-xs text-muted-foreground">
              Demonstração interativa com dados fictícios, baseada na interface atual do Bom Trato.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
