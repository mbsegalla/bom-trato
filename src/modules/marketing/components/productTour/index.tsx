'use client';

import { ArrowRight } from 'lucide-react';
import { type KeyboardEvent, useState } from 'react';

import { ProductTourShell } from './components/productTourShell';
import { type ProductTourId, productTourItems } from './data/productTour.data';

export function ProductTour() {
  const [activeId, setActiveId] = useState<ProductTourId>('overview');
  const activeItem = productTourItems.find((item) => item.id === activeId) ?? productTourItems[0];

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
    document.getElementById(`product-tour-tab-${nextId}`)?.focus();
  }

  return (
    <section
      id="product-tour"
      aria-labelledby="product-tour-title"
      className="scroll-mt-24 px-6 py-12 sm:py-16 lg:px-10"
    >
      <div className="mx-auto max-w-7xl">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold tracking-widest text-primary uppercase">Veja o Bom Trato por dentro</p>

          <h2
            id="product-tour-title"
            className="mt-4 font-heading text-3xl leading-tight font-semibold tracking-tight sm:text-4xl"
          >
            Conheça o sistema na prática.
          </h2>

          <p className="mt-5 leading-relaxed text-muted-foreground">
            Escolha uma área para explorar como o Bom Trato organiza as etapas do seu atendimento.
          </p>
        </div>

        <div role="tablist" aria-label="Áreas do Bom Trato" className="mt-8 flex flex-wrap gap-2">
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
              className={
                activeId === id
                  ? 'min-h-11 cursor-pointer rounded-lg bg-primary px-3 py-2 text-sm font-semibold text-primary-foreground focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring'
                  : 'min-h-11 cursor-pointer rounded-lg border border-border bg-card px-3 py-2 text-sm font-medium text-muted-foreground hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring'
              }
            >
              {label}
            </button>
          ))}
        </div>

        <div
          id="product-tour-panel"
          role="tabpanel"
          aria-labelledby={`product-tour-tab-${activeId}`}
          tabIndex={0}
          className="mt-8 grid min-w-0 gap-6 lg:grid-cols-[minmax(0,0.65fr)_minmax(0,1.35fr)] lg:items-center lg:gap-10"
        >
          <div>
            <p className="text-xs font-semibold tracking-widest text-primary uppercase">{activeItem.eyebrow}</p>

            <h3 className="mt-3 font-heading text-2xl font-semibold tracking-tight">{activeItem.title}</h3>

            <p className="mt-3 leading-relaxed text-muted-foreground">{activeItem.description}</p>

            <a
              href="#pricing"
              className="mt-5 inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-primary hover:underline"
            >
              Conhecer os planos
              <ArrowRight aria-hidden="true" className="size-4" />
            </a>
          </div>

          <div className="min-w-0">
            <ProductTourShell activeId={activeId} onSelect={setActiveId} />

            <p className="mt-4 text-center text-xs text-muted-foreground">
              Demonstração com dados fictícios baseada na interface atual do Bom Trato.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
