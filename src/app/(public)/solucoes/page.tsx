import { ArrowRight } from 'lucide-react';
import type { Metadata } from 'next';

import { MarketingCallToAction } from '@/modules/marketing/components/marketingCallToAction';
import { MarketingCategoryGrid } from '@/modules/marketing/components/marketingCategoryGrid';
import { MarketingFooter } from '@/modules/marketing/components/marketingFooter';
import { MarketingHeader } from '@/modules/marketing/components/marketingHeader';
import { MarketingLink } from '@/modules/marketing/components/marketingLink';
import { marketingTrial } from '@/modules/marketing/data/marketing.data';

const title = 'Soluções para autônomos e prestadores de serviços';
const description =
  'Conheça como o Bom Trato ajuda autônomos, profissionais liberais e pequenas empresas de serviços a organizar clientes, agenda, propostas e recebimentos.';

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
              Seu trabalho é único. Sua gestão pode ser simples.
            </h1>

            <p className="mt-4 max-w-2xl leading-relaxed text-muted-foreground">{description}</p>

            <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
              <MarketingLink href={marketingTrial.href}>
                {marketingTrial.actionLabel}
                <ArrowRight aria-hidden="true" className="size-4" />
              </MarketingLink>

              <MarketingLink href="/#product-tour" variant="outline">
                Ver o sistema por dentro
              </MarketingLink>
            </div>

            <p className="mt-4 text-sm text-muted-foreground">
              {marketingTrial.durationDays} dias grátis, sem cartão de crédito e sem cobrança automática.
            </p>
          </div>
        </section>

        <section aria-label="Áreas de atuação" className="px-6 py-12 sm:py-16 lg:px-10">
          <div className="mx-auto max-w-7xl">
            <p className="max-w-3xl leading-relaxed text-muted-foreground">
              Encontre exemplos próximos da sua rotina. As áreas abaixo não limitam quem pode usar o Bom Trato: os
              recursos de gestão são compartilhados, e você decide quais utilizar.
            </p>

            <div className="mt-8">
              <MarketingCategoryGrid detailed />
            </div>

            <div className="mt-8 rounded-2xl border border-border bg-muted/20 p-6 sm:p-8">
              <h2 className="font-heading text-xl font-semibold tracking-tight">Não encontrou sua profissão?</h2>

              <p className="mt-2 max-w-2xl leading-relaxed text-muted-foreground">
                Se você presta serviços e precisa organizar clientes, agenda, propostas ou recebimentos, conheça os
                recursos do Bom Trato e veja como eles se encaixam no seu negócio.
              </p>

              <MarketingLink href="/#features" variant="outline" className="mt-5">
                Conhecer as funcionalidades
                <ArrowRight aria-hidden="true" className="size-4" />
              </MarketingLink>
            </div>
          </div>
        </section>

        <MarketingCallToAction />
      </main>

      <MarketingFooter />
    </div>
  );
}
