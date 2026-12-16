import { ArrowLeft, MapPin, MessageCircle, Wrench } from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';

import { JsonLd } from '@/components/jsonLd';
import { siteConfig } from '@/config/site.config';
import { PublicLeadRequest } from '@/modules/leads/components/publicLeadRequest';
import { legalIdentity } from '@/modules/legal/data/legal.data';
import { MarketingFooter } from '@/modules/marketing/components/marketingFooter';
import { MarketingHeader } from '@/modules/marketing/components/marketingHeader';
import { publicRobots } from '@/modules/marketing/helpers/publicSeo.helper';
import { OrganizationLogo } from '@/modules/organizations/components/organizationLogo';
import { ProfessionalPortfolio } from '@/modules/publicProfiles/components/professionalPortfolio';
import {
  getPublicProfessional,
  getPublicWhatsappUrl,
  PublicDirectoryError,
} from '@/modules/publicProfiles/services/publicDirectory.service';
import type { PublicProfessional } from '@/modules/publicProfiles/types/publicProfile.types';
import { RatingSummary } from '@/modules/reviews/components/ratingSummary';
import { ReviewCard } from '@/modules/reviews/components/reviewCard';

interface ProfessionalPageProps {
  params: Promise<{ slug: string }>;
}

function professionalDescription(professional: PublicProfessional): string {
  if (professional.headline) {
    return `${professional.headline} — ${professional.name} em ${professional.city}/${professional.state}.`;
  }

  const services = professional.services
    .slice(0, 3)
    .map((service) => service.name)
    .join(', ');

  if (services) {
    return `${professional.name} em ${professional.city}/${professional.state}. Serviços: ${services}. Veja avaliações e solicite orçamento pelo Bom Trato.`;
  }

  return `Conheça ${professional.name} em ${professional.city}/${professional.state} e solicite orçamento pelo Bom Trato.`;
}

export async function generateMetadata({ params }: ProfessionalPageProps): Promise<Metadata> {
  const { slug } = await params;

  try {
    const professional = await getPublicProfessional(slug);
    const description = professionalDescription(professional);
    const canonical = `/profissionais/${professional.slug}`;

    return {
      title: `${professional.name} em ${professional.city}`,
      description,
      alternates: {
        canonical,
      },
      robots: publicRobots(legalIdentity.isPreview),
      openGraph: {
        type: 'website',
        locale: siteConfig.locale,
        url: canonical,
        siteName: siteConfig.name,
        title: `${professional.name} em ${professional.city} | Bom Trato`,
        description,
      },
    };
  } catch {
    return {
      title: 'Profissional não encontrado',
      robots: {
        index: false,
        follow: false,
      },
    };
  }
}

export default async function ProfessionalPage({ params }: ProfessionalPageProps) {
  const { slug } = await params;

  let professional;

  try {
    professional = await getPublicProfessional(slug);
  } catch (error: unknown) {
    if (error instanceof PublicDirectoryError && error.status === 404) {
      notFound();
    }

    throw error;
  }

  const professionalUrl = new URL(`/profissionais/${professional.slug}`, siteConfig.url).toString();

  const professionalJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'LocalBusiness',
    name: professional.name,
    url: professionalUrl,
    description: professionalDescription(professional),
    image: professional.logoUrl ?? undefined,
    address: {
      '@type': 'PostalAddress',
      addressLocality: professional.city,
      addressRegion: professional.state,
      addressCountry: 'BR',
    },
    areaServed: {
      '@type': 'City',
      name: professional.city,
    },
    makesOffer:
      professional.services.length > 0
        ? professional.services.map((service) => ({
            '@type': 'Offer',
            itemOffered: {
              '@type': 'Service',
              name: service.name,
              description: service.description ?? undefined,
            },
          }))
        : undefined,
    aggregateRating:
      professional.ratingAverage !== null && professional.ratingCount > 0
        ? {
            '@type': 'AggregateRating',
            ratingValue: professional.ratingAverage,
            ratingCount: professional.ratingCount,
            bestRating: 5,
            worstRating: 1,
          }
        : undefined,
  };

  const breadcrumbJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      {
        '@type': 'ListItem',
        position: 1,
        name: 'Bom Trato',
        item: siteConfig.url.toString(),
      },
      {
        '@type': 'ListItem',
        position: 2,
        name: 'Profissionais',
        item: new URL('/profissionais', siteConfig.url).toString(),
      },
      {
        '@type': 'ListItem',
        position: 3,
        name: professional.name,
        item: professionalUrl,
      },
    ],
  };

  return (
    <div className="min-h-dvh bg-background">
      <MarketingHeader />

      <JsonLd data={[professionalJsonLd, breadcrumbJsonLd]} />

      <main className="px-4 py-8 sm:px-6 sm:py-12 lg:px-10">
        <div className="mx-auto max-w-5xl">
          <Link
            href="/profissionais"
            className="inline-flex min-h-11 items-center gap-2 rounded-sm text-sm font-medium text-primary hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
          >
            <ArrowLeft aria-hidden="true" className="size-4" />
            Voltar para profissionais
          </Link>

          <section
            aria-labelledby="professional-name"
            className="mt-4 rounded-2xl border border-border bg-card p-4 sm:p-8"
          >
            <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
              <div className="flex min-w-0 flex-1 flex-col gap-4 sm:flex-row sm:items-start">
                <OrganizationLogo
                  name={professional.name}
                  logoUrl={professional.logoUrl}
                  className="size-20 rounded-2xl sm:size-24"
                />

                <div className="min-w-0 flex-1">
                  <p className="text-xs font-semibold tracking-wide text-primary uppercase">Perfil profissional</p>

                  <h1
                    id="professional-name"
                    className="mt-2 font-heading text-3xl font-semibold tracking-tight wrap-anywhere sm:text-4xl"
                  >
                    {professional.name}
                  </h1>

                  {professional.headline && (
                    <p className="mt-3 leading-relaxed wrap-anywhere text-muted-foreground">{professional.headline}</p>
                  )}

                  <p className="mt-3 flex items-start gap-2 text-sm wrap-anywhere text-muted-foreground">
                    <MapPin aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
                    {professional.city} - {professional.state}
                  </p>

                  <div className="mt-3">
                    <RatingSummary average={professional.ratingAverage} count={professional.ratingCount} />
                  </div>
                </div>
              </div>

              <div className="flex min-w-0 flex-col gap-2 border-t border-border pt-5 sm:flex-row sm:flex-wrap lg:w-56 lg:shrink-0 lg:flex-col lg:border-t-0 lg:pt-0">
                <PublicLeadRequest
                  slug={professional.slug}
                  professionalName={professional.name}
                  services={professional.services.map((service) => ({
                    id: service.id,
                    name: service.name,
                  }))}
                />

                {professional.whatsappAvailable && (
                  <a
                    href={getPublicWhatsappUrl(professional.slug)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-border px-4 text-sm font-medium transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
                  >
                    <MessageCircle aria-hidden="true" className="size-5" />
                    WhatsApp
                  </a>
                )}

                <p className="text-xs leading-relaxed text-muted-foreground">
                  Fale diretamente com o profissional para combinar o atendimento e o orçamento.
                </p>
              </div>
            </div>
          </section>

          <nav aria-label="Seções do perfil" className="mt-5 flex flex-wrap gap-x-5 gap-y-1 border-b border-border">
            {professional.description && (
              <a
                href="#sobre"
                className="inline-flex min-h-11 items-center text-sm font-medium text-muted-foreground hover:text-primary"
              >
                Sobre
              </a>
            )}

            {professional.services.length > 0 && (
              <a
                href="#servicos"
                className="inline-flex min-h-11 items-center text-sm font-medium text-muted-foreground hover:text-primary"
              >
                Serviços
              </a>
            )}

            {professional.portfolio.length > 0 && (
              <a
                href="#trabalhos"
                className="inline-flex min-h-11 items-center text-sm font-medium text-muted-foreground hover:text-primary"
              >
                Trabalhos
              </a>
            )}

            <a
              href="#avaliacoes"
              className="inline-flex min-h-11 items-center text-sm font-medium text-muted-foreground hover:text-primary"
            >
              Avaliações
            </a>
          </nav>

          {professional.description && (
            <section id="sobre" aria-labelledby="professional-about" className="scroll-mt-28 py-8">
              <h2 id="professional-about" className="font-heading text-xl font-semibold">
                Sobre o profissional
              </h2>

              <p className="mt-4 max-w-3xl leading-relaxed wrap-anywhere whitespace-pre-line text-muted-foreground">
                {professional.description}
              </p>
            </section>
          )}

          {professional.services.length > 0 && (
            <section
              id="servicos"
              aria-labelledby="professional-services"
              className="scroll-mt-28 border-t border-border py-8"
            >
              <div className="flex items-center gap-2">
                <Wrench aria-hidden="true" className="size-5 shrink-0 text-primary" />

                <h2 id="professional-services" className="font-heading text-xl font-semibold">
                  Serviços oferecidos
                </h2>
              </div>

              <p className="mt-2 text-sm text-muted-foreground">
                Conheça o catálogo divulgado pelo profissional e solicite orçamento para o seu atendimento.
              </p>

              <div className="mt-5 grid gap-x-6 sm:grid-cols-2">
                {professional.services.map((service) => (
                  <article key={service.id} className="min-w-0 border-b border-border py-4">
                    <h3 className="font-medium wrap-anywhere">{service.name}</h3>

                    {service.description && (
                      <p className="mt-2 text-sm leading-relaxed wrap-anywhere whitespace-pre-line text-muted-foreground">
                        {service.description}
                      </p>
                    )}
                  </article>
                ))}
              </div>
            </section>
          )}

          <ProfessionalPortfolio slug={professional.slug} photos={professional.portfolio} />

          <section
            id="avaliacoes"
            aria-labelledby="professional-reviews"
            className="scroll-mt-28 border-t border-border py-8"
          >
            <h2 id="professional-reviews" className="font-heading text-xl font-semibold">
              Avaliações
            </h2>

            <div className="mt-3">
              <RatingSummary average={professional.ratingAverage} count={professional.ratingCount} />
            </div>

            <p className="mt-2 text-sm text-muted-foreground">
              Avaliações de atendimentos verificados pela plataforma.
            </p>

            {professional.reviews.length === 0 ? (
              <p className="mt-5 rounded-xl border border-border bg-muted/20 p-4 text-sm text-muted-foreground">
                Este profissional ainda não recebeu avaliações verificadas.
              </p>
            ) : (
              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                {professional.reviews.map((review) => (
                  <ReviewCard
                    key={review.id}
                    reviewerDisplayName={review.reviewerDisplayName}
                    rating={review.rating}
                    comment={review.comment}
                    createdAt={review.createdAt}
                  />
                ))}
              </div>
            )}
          </section>
        </div>
      </main>

      <MarketingFooter />
    </div>
  );
}
