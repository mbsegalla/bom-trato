import type { Metadata } from 'next';
import Link from 'next/link';

import { MarketingCallToAction } from '@/modules/marketing/components/marketingCallToAction';
import { MarketingFooter } from '@/modules/marketing/components/marketingFooter';
import { MarketingHeader } from '@/modules/marketing/components/marketingHeader';
import { marketingSegmentHref, marketingSegments } from '@/modules/marketing/data/marketingSegments.data';

const title = 'Soluções para prestadores de serviços';
const description =
  'Conheça como o Bom Trato ajuda eletricistas, encanadores, técnicos de manutenção e empresas de limpeza a organizar seus negócios.';

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: '/solucoes' },
  openGraph: { type: 'website', url: '/solucoes', title: `${title} | Bom Trato`, description, locale: 'pt_BR' },
};

export default function SolutionsPage() {
  return (
    <div className="min-h-dvh bg-background text-foreground">
      <MarketingHeader />

      <main id="main-content">
        <section className="border-b border-border bg-muted/20 px-6 py-12 sm:py-16 lg:px-10">
          <div className="mx-auto max-w-7xl">
            <p className="text-xs font-semibold tracking-widest text-primary uppercase">Soluções Bom Trato</p>

            <h1 className="mt-3 max-w-3xl font-heading text-3xl font-semibold tracking-tight sm:text-4xl lg:text-5xl">
              Gestão que acompanha o seu tipo de serviço.
            </h1>

            <p className="mt-4 max-w-2xl leading-relaxed text-muted-foreground">{description}</p>
          </div>
        </section>

        <section aria-label="Segmentos de atuação" className="px-6 py-12 lg:px-10">
          <div className="mx-auto grid max-w-7xl gap-x-8 sm:grid-cols-2">
            {marketingSegments.map((segment) => (
              <article key={segment.slug} className="min-w-0 border-t border-border py-6">
                <h2 className="font-heading text-xl font-semibold">
                  <Link href={marketingSegmentHref(segment.slug)} className="text-primary hover:underline">
                    {segment.title}
                  </Link>
                </h2>

                <p className="mt-3 leading-relaxed text-muted-foreground">{segment.description}</p>

                <Link
                  href={marketingSegmentHref(segment.slug)}
                  aria-label={`Conhecer solução para ${segment.label}`}
                  className="mt-3 inline-flex min-h-11 items-center text-sm font-semibold text-primary hover:underline"
                >
                  Conhecer a solução
                </Link>
              </article>
            ))}
          </div>
        </section>

        <MarketingCallToAction />
      </main>

      <MarketingFooter />
    </div>
  );
}
