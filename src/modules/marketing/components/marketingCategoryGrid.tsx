import { ArrowRight, BriefcaseBusiness, Camera, Dumbbell, HeartPulse, House, Scissors, Users, Wrench } from 'lucide-react';
import Link from 'next/link';

import {
  marketingCategories,
  marketingCategoryHref,
  marketingSegmentHref,
  marketingSegments,
} from '../data/marketingSegments.data';

const categoryIcons = {
  'servicos-tecnicos': Wrench,
  'servicos-residenciais': House,
  'fotografia-e-criatividade': Camera,
  'esporte-e-bem-estar': Dumbbell,
  'beleza-e-cuidados': Scissors,
  'consultoria-e-educacao': BriefcaseBusiness,
  'saude-administrativa': HeartPulse,
  'outros-servicos': Users,
};

interface MarketingCategoryGridProps {
  detailed?: boolean;
}

export function MarketingCategoryGrid({ detailed = false }: MarketingCategoryGridProps) {
  return (
    <div className={detailed ? 'grid gap-5 lg:grid-cols-2' : 'grid gap-4 sm:grid-cols-2 lg:grid-cols-4'}>
      {marketingCategories.map((category) => {
        const Icon = categoryIcons[category.id];
        const segments = marketingSegments.filter((segment) => segment.categoryId === category.id);

        return (
          <article
            key={category.id}
            id={detailed ? `area-${category.id}` : undefined}
            className="flex min-w-0 scroll-mt-28 flex-col rounded-2xl border border-border bg-card p-5 sm:p-6"
          >
            <div className="flex size-11 items-center justify-center rounded-xl bg-secondary text-primary">
              <Icon aria-hidden="true" className="size-6" strokeWidth={1.5} />
            </div>

            {detailed ? (
              <h2 className="mt-4 font-heading text-xl font-semibold tracking-tight">{category.label}</h2>
            ) : (
              <h3 className="mt-4 text-base font-semibold tracking-tight">{category.label}</h3>
            )}

            <p className="mt-2 text-sm leading-relaxed font-medium text-foreground">{category.examples}</p>

            <p className="mt-2 flex-1 text-sm leading-relaxed text-muted-foreground">{category.description}</p>

            {detailed ? (
              <ul className="mt-5 space-y-1 border-t border-border pt-3">
                {segments.map((segment) => (
                  <li key={segment.slug}>
                    <Link
                      href={marketingSegmentHref(segment.slug)}
                      className="inline-flex min-h-11 items-center gap-2 rounded-sm text-sm font-semibold text-primary hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                    >
                      {segment.title}
                      <ArrowRight aria-hidden="true" className="size-4 shrink-0" />
                    </Link>
                  </li>
                ))}
                {segments.length === 0 && (
                  <li>
                    <Link
                      href="/#features"
                      className="inline-flex min-h-11 items-center gap-2 rounded-sm text-sm font-semibold text-primary hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                    >
                      Conhecer os recursos
                      <ArrowRight aria-hidden="true" className="size-4 shrink-0" />
                    </Link>
                  </li>
                )}
              </ul>
            ) : (
              <Link
                href={marketingCategoryHref(category.id)}
                aria-label={`Conhecer soluções para ${category.label}`}
                className="mt-4 inline-flex min-h-11 items-center gap-2 self-start rounded-sm text-sm font-semibold text-primary hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              >
                Conhecer soluções
                <ArrowRight aria-hidden="true" className="size-4 shrink-0" />
              </Link>
            )}
          </article>
        );
      })}
    </div>
  );
}
