import { ArrowRight, CheckCircle2 } from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';

import { JsonLd } from '@/components/jsonLd';
import { siteConfig } from '@/config/site.config';
import { MarketingCallToAction } from '@/modules/marketing/components/marketingCallToAction';
import { MarketingFooter } from '@/modules/marketing/components/marketingFooter';
import { MarketingHeader } from '@/modules/marketing/components/marketingHeader';
import { MarketingLink } from '@/modules/marketing/components/marketingLink';
import { marketingTrial } from '@/modules/marketing/data/marketing.data';
import {
  findMarketingSegment,
  marketingSegmentHref,
  marketingSegments,
} from '@/modules/marketing/data/marketingSegments.data';

interface SegmentPageProps {
  params: Promise<{ segment: string }>;
}

export const dynamicParams = false;

export function generateStaticParams() {
  return marketingSegments.map(({ slug }) => ({ segment: slug }));
}

export async function generateMetadata({ params }: SegmentPageProps): Promise<Metadata> {
  const segment = findMarketingSegment((await params).segment);

  if (!segment) notFound();

  const canonical = marketingSegmentHref(segment.slug);

  return {
    title: segment.title,
    description: segment.description,
    alternates: { canonical },
    openGraph: {
      type: 'website',
      locale: siteConfig.locale,
      url: canonical,
      siteName: siteConfig.name,
      title: `${segment.title} | Bom Trato`,
      description: segment.description,
    },
  };
}

export default async function SegmentPage({ params }: SegmentPageProps) {
  const segment = findMarketingSegment((await params).segment);

  if (!segment) notFound();

  const canonical = marketingSegmentHref(segment.slug);
  const breadcrumbs = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: siteConfig.name, item: siteConfig.url.toString() },
      { '@type': 'ListItem', position: 2, name: 'Soluções', item: new URL('/solucoes', siteConfig.url).toString() },
      { '@type': 'ListItem', position: 3, name: segment.label, item: new URL(canonical, siteConfig.url).toString() },
    ],
  };

  return (
    <div className="min-h-dvh bg-background text-foreground">
      <MarketingHeader />

      <JsonLd data={breadcrumbs} />

      <main id="main-content">
        <section className="border-b border-border bg-muted/20 px-6 py-10 sm:py-16 lg:px-10">
          <div className="mx-auto max-w-7xl">
            <nav
              aria-label="Localização na página"
              className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground"
            >
              <Link href="/" className="hover:text-primary hover:underline">
                Início
              </Link>
              <span aria-hidden="true">/</span>
              <Link href="/solucoes" className="hover:text-primary hover:underline">
                Soluções
              </Link>
              <span aria-hidden="true">/</span>
              <span aria-current="page">{segment.label}</span>
            </nav>

            <p className="mt-6 text-xs font-semibold tracking-widest text-primary uppercase">{segment.label}</p>

            <h1 className="mt-3 max-w-4xl font-heading text-3xl leading-tight font-semibold tracking-tight sm:text-4xl lg:text-5xl">
              {segment.title}
            </h1>

            <p className="mt-4 max-w-3xl text-lg leading-relaxed font-medium text-primary sm:text-xl">
              {segment.headline}
            </p>

            <p className="mt-5 max-w-2xl leading-relaxed text-muted-foreground">{segment.description}</p>

            <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
              <MarketingLink href={marketingTrial.href}>
                {marketingTrial.actionLabel}
                <ArrowRight aria-hidden="true" className="size-4" />
              </MarketingLink>

              <MarketingLink href="/#product-tour" variant="outline">
                Ver o sistema por dentro
              </MarketingLink>
            </div>

            <ul className="mt-5 flex flex-wrap gap-x-5 gap-y-2 text-xs text-muted-foreground sm:text-sm">
              {marketingTrial.benefits.map((benefit) => (
                <li key={benefit} className="flex items-center gap-2">
                  <CheckCircle2 aria-hidden="true" className="size-4 shrink-0 text-primary" />
                  {benefit}
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section aria-labelledby="segment-workflow" className="px-6 py-12 sm:py-16 lg:px-10">
          <div className="mx-auto max-w-7xl">
            <h2
              id="segment-workflow"
              className="max-w-3xl font-heading text-2xl font-semibold tracking-tight sm:text-3xl"
            >
              {segment.workflowTitle}
            </h2>

            <ol className="mt-6 grid gap-6 lg:grid-cols-3">
              {segment.steps.map((step, index) => (
                <li key={step.title} className="border-t border-border pt-5">
                  <p className="text-sm font-semibold text-primary">Etapa {index + 1}</p>
                  <h3 className="mt-3 text-lg font-semibold">{step.title}</h3>
                  <p className="mt-2 leading-relaxed text-muted-foreground">{step.description}</p>
                </li>
              ))}
            </ol>

            <Link
              href="/#features"
              className="mt-6 inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-primary hover:underline"
            >
              Conhecer todos os recursos
              <ArrowRight aria-hidden="true" className="size-4" />
            </Link>
          </div>
        </section>

        <section
          aria-labelledby="segment-faq"
          className="border-y border-border bg-muted/20 px-6 py-12 sm:py-16 lg:px-10"
        >
          <div className="mx-auto max-w-7xl">
            <h2 id="segment-faq" className="font-heading text-2xl font-semibold tracking-tight sm:text-3xl">
              Dúvidas sobre a sua rotina
            </h2>

            <div className="mt-6 max-w-3xl divide-y divide-border border-y border-border">
              {segment.questions.map(({ question, answer }) => (
                <details key={question}>
                  <summary className="cursor-pointer rounded-sm py-4 font-medium focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring">
                    {question}
                  </summary>
                  <p className="pb-5 text-sm leading-relaxed text-muted-foreground">{answer}</p>
                </details>
              ))}
            </div>

            <Link
              href="/#pricing"
              className="mt-6 inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-primary hover:underline"
            >
              Comparar planos e recursos
              <ArrowRight aria-hidden="true" className="size-4" />
            </Link>
          </div>
        </section>

        <section aria-label="Outras soluções" className="px-6 py-10 lg:px-10">
          <div className="mx-auto max-w-7xl">
            <h2 className="font-heading text-xl font-semibold">Outras áreas de atuação</h2>

            <div className="mt-4 flex flex-wrap gap-4">
              {marketingSegments
                .filter((item) => item.slug !== segment.slug)
                .sort(
                  (left, right) =>
                    Number(right.categoryId === segment.categoryId) - Number(left.categoryId === segment.categoryId),
                )
                .map((item) => (
                  <Link
                    key={item.slug}
                    href={marketingSegmentHref(item.slug)}
                    className="inline-flex min-h-11 items-center rounded-lg border border-border px-4 text-sm font-medium hover:bg-muted"
                  >
                    {item.label}
                  </Link>
                ))}
            </div>

            <Link
              href="/solucoes"
              className="mt-5 inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-primary hover:underline"
            >
              Explorar todas as áreas de atuação
              <ArrowRight aria-hidden="true" className="size-4" />
            </Link>
          </div>
        </section>

        <MarketingCallToAction />
      </main>

      <MarketingFooter />
    </div>
  );
}
