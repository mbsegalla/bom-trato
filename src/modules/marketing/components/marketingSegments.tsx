import { ArrowRight } from 'lucide-react';
import Link from 'next/link';

import { marketingSegmentHref, marketingSegments } from '../data/marketingSegments.data';

export function MarketingSegments() {
  return (
    <section
      id="solucoes"
      aria-labelledby="marketing-segments-title"
      className="scroll-mt-24 px-6 py-12 sm:py-16 lg:px-10"
    >
      <div className="mx-auto max-w-7xl">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold tracking-widest text-primary uppercase">Para o seu tipo de negócio</p>

            <h2
              id="marketing-segments-title"
              className="mt-3 font-heading text-3xl font-semibold tracking-tight sm:text-4xl"
            >
              Conheça o Bom Trato na sua rotina.
            </h2>

            <p className="mt-3 leading-relaxed text-muted-foreground">
              Veja exemplos de como organizar o trabalho em diferentes áreas de prestação de serviços.
            </p>
          </div>

          <Link
            href="/solucoes"
            className="inline-flex min-h-11 shrink-0 items-center gap-2 rounded-sm text-sm font-semibold text-primary hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
          >
            Todas as soluções
            <ArrowRight aria-hidden="true" className="size-4" />
          </Link>
        </div>

        <div className="mt-6 grid gap-x-8 sm:grid-cols-2">
          {marketingSegments.map((segment) => (
            <article key={segment.slug} className="min-w-0 border-t border-border py-5">
              <h3 className="text-lg font-semibold">
                <Link
                  href={marketingSegmentHref(segment.slug)}
                  className="inline-flex min-h-11 items-center gap-2 rounded-sm hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                >
                  {segment.label}
                  <ArrowRight aria-hidden="true" className="size-4 shrink-0 text-primary" />
                </Link>
              </h3>

              <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{segment.summary}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
