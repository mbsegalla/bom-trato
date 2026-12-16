import { ArrowRight, MapPin, MessageCircle } from 'lucide-react';
import Link from 'next/link';

import { OrganizationLogo } from '@/modules/organizations/components/organizationLogo';
import { RatingSummary } from '@/modules/reviews/components/ratingSummary';

import { getPublicWhatsappUrl } from '../services/publicDirectory.service';
import type { PublicProfessionalCard as Professional } from '../types/publicProfile.types';

interface ProfessionalCardProps {
  professional: Professional;
}

export function ProfessionalCard({ professional }: ProfessionalCardProps) {
  return (
    <article className="flex h-full min-w-0 flex-col rounded-xl border border-border bg-card p-4 sm:p-5">
      <div className="flex min-w-0 items-start gap-3">
        <OrganizationLogo
          name={professional.name}
          logoUrl={professional.logoUrl}
          className="size-12 rounded-xl sm:size-14"
        />

        <div className="min-w-0">
          <h3 className="text-lg font-semibold wrap-anywhere">
            <Link
              href={`/profissionais/${professional.slug}`}
              className="rounded-sm hover:text-primary hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              {professional.name}
            </Link>
          </h3>

          <p className="mt-1 flex items-start gap-1.5 text-sm wrap-anywhere text-muted-foreground">
            <MapPin aria-hidden="true" className="size-3.5 shrink-0" />
            {professional.city} - {professional.state}
          </p>
        </div>
      </div>

      <div className="mt-4">
        <RatingSummary average={professional.ratingAverage} count={professional.ratingCount} compact />
      </div>

      <p className="mt-3 text-sm leading-relaxed wrap-anywhere text-muted-foreground">
        {professional.headline ?? 'Profissional disponível no Bom Trato.'}
      </p>

      {professional.services.length > 0 && (
        <div className="mt-4 flex flex-wrap gap-2">
          {professional.services.map((service) => (
            <span
              key={service.id}
              className="max-w-full rounded-full bg-secondary px-3 py-1.5 text-xs wrap-anywhere text-secondary-foreground"
            >
              {service.name}
            </span>
          ))}
        </div>
      )}

      <div className="mt-auto flex flex-wrap gap-2 pt-5">
        <Link
          href={`/profissionais/${professional.slug}`}
          className="inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
        >
          Ver perfil
          <ArrowRight aria-hidden="true" className="size-4" />
        </Link>

        {professional.whatsappAvailable && (
          <a
            href={getPublicWhatsappUrl(professional.slug)}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-lg border border-border px-4 text-sm font-medium transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
          >
            <MessageCircle aria-hidden="true" className="size-4" />
            WhatsApp
          </a>
        )}
      </div>
    </article>
  );
}
