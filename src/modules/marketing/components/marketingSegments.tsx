import { ArrowRight } from 'lucide-react';
import Link from 'next/link';

import { MarketingCategoryGrid } from './marketingCategoryGrid';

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
            <p className="text-xs font-semibold tracking-widest text-primary uppercase">Para quem presta serviços</p>

            <h2
              id="marketing-segments-title"
              className="mt-3 font-heading text-3xl font-semibold tracking-tight sm:text-4xl"
            >
              Diferentes profissões. Uma gestão mais simples.
            </h2>

            <p className="mt-3 leading-relaxed text-muted-foreground">
              De atendimentos individuais a pequenas equipes, o Bom Trato ajuda você a organizar seu negócio. Explore
              exemplos de áreas que podem aproveitar nossos recursos.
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

        <div className="mt-8">
          <MarketingCategoryGrid />
        </div>

        <p className="mt-6 text-center text-sm leading-relaxed text-muted-foreground">
          Sua profissão não está na lista? Esses são exemplos, não requisitos. Escolha os recursos que fazem sentido
          para seu trabalho.
        </p>
      </div>
    </section>
  );
}
