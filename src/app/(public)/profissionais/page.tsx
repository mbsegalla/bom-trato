import { ArrowLeft, ArrowRight, MapPin, Search } from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';

import { legalIdentity } from '@/modules/legal/data/legal.data';
import { MarketingFooter } from '@/modules/marketing/components/marketingFooter';
import { MarketingHeader } from '@/modules/marketing/components/marketingHeader';
import { publicRobots } from '@/modules/marketing/helpers/publicSeo.helper';
import { ProfessionalCard } from '@/modules/publicProfiles/components/professionalCard';
import {
  canAdvanceDirectoryPage,
  directoryStates,
  hasDirectoryFilters,
  parsePublicDirectoryQuery,
  publicDirectoryHref,
  type PublicDirectorySearchParams,
} from '@/modules/publicProfiles/helpers/publicDirectoryQuery.helper';
import { getPublicProfessionals } from '@/modules/publicProfiles/services/publicDirectory.service';

interface ProfessionalsPageProps {
  searchParams: Promise<PublicDirectorySearchParams>;
}

export async function generateMetadata({ searchParams }: ProfessionalsPageProps): Promise<Metadata> {
  const query = parsePublicDirectoryQuery(await searchParams);
  const filtered = hasDirectoryFilters(query) || query.page > 1;
  const description =
    'Encontre profissionais e prestadores de serviços, veja avaliações e solicite orçamento pelo Bom Trato.';

  return {
    title: 'Profissionais',
    description,
    alternates: { canonical: '/profissionais' },
    robots: publicRobots(legalIdentity.isPreview, filtered),
    openGraph: {
      type: 'website',
      locale: 'pt_BR',
      url: '/profissionais',
      title: 'Profissionais | Bom Trato',
      description,
    },
  };
}

export default async function ProfessionalsPage({ searchParams }: ProfessionalsPageProps) {
  const query = parsePublicDirectoryQuery(await searchParams);
  const { search, city, state, page } = query;
  const filtered = hasDirectoryFilters(query);
  const result = await getPublicProfessionals(query).catch(() => null);

  return (
    <div className="min-h-dvh bg-background">
      <MarketingHeader />

      <main className="min-w-0">
        <section className="border-b border-border bg-muted/20 px-4 py-10 sm:px-6 sm:py-14 lg:px-10">
          <div className="mx-auto max-w-7xl">
            <div className="max-w-3xl">
              <p className="text-xs font-semibold tracking-widest text-primary uppercase">Vitrine Bom Trato</p>

              <h1 className="mt-3 font-heading text-3xl font-semibold tracking-tight sm:text-4xl lg:text-5xl">
                Encontre um profissional para o seu próximo serviço.
              </h1>

              <p className="mt-4 max-w-2xl leading-relaxed text-muted-foreground">
                Conheça os serviços oferecidos, veja avaliações de atendimentos realizados e entre em contato
                diretamente com o prestador.
              </p>
            </div>

            <form
              role="search"
              aria-label="Buscar profissionais"
              action="/profissionais"
              method="get"
              className="mt-8 grid min-w-0 items-end gap-3 rounded-xl border border-border bg-card p-4 sm:grid-cols-2 sm:p-5 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)_8rem_auto]"
            >
              <label className="block min-w-0 space-y-2">
                <span className="text-sm font-medium">Serviço ou profissional</span>

                <span className="relative block">
                  <Search
                    aria-hidden="true"
                    className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
                  />

                  <input
                    type="search"
                    name="search"
                    defaultValue={search}
                    maxLength={100}
                    placeholder="Eletricista, pintura, limpeza..."
                    className="h-12 w-full min-w-0 rounded-xl border border-input bg-background pr-3 pl-10 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
                  />
                </span>
              </label>

              <label className="block min-w-0 space-y-2">
                <span className="text-sm font-medium">Cidade</span>

                <span className="relative block">
                  <MapPin
                    aria-hidden="true"
                    className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
                  />

                  <input
                    name="city"
                    defaultValue={city}
                    maxLength={100}
                    placeholder="Digite uma cidade"
                    className="h-12 w-full min-w-0 rounded-xl border border-input bg-background pr-3 pl-10 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
                  />
                </span>
              </label>

              <div className="min-w-0 space-y-2">
                <label htmlFor="directory-state" className="block text-sm font-medium">
                  Estado
                </label>

                <select
                  id="directory-state"
                  name="state"
                  defaultValue={state}
                  className="h-12 w-full min-w-0 cursor-pointer rounded-xl border border-input bg-background px-3 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
                >
                  <option value="">Todos</option>
                  {directoryStates.map((code) => (
                    <option key={code} value={code}>
                      {code}
                    </option>
                  ))}
                </select>
              </div>

              <button
                type="submit"
                className="inline-flex min-h-12 cursor-pointer items-center justify-center gap-2 rounded-xl bg-primary px-5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
              >
                <Search aria-hidden="true" className="size-4" />
                Buscar
              </button>
            </form>
          </div>
        </section>

        <section aria-labelledby="directory-results" className="px-4 py-10 sm:px-6 sm:py-12 lg:px-10">
          <div className="mx-auto max-w-7xl">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="min-w-0">
                <h2 id="directory-results" className="font-heading text-2xl font-semibold tracking-tight">
                  {filtered ? 'Resultados da busca' : 'Profissionais na vitrine'}
                </h2>

                {filtered && (
                  <p className="mt-2 text-sm leading-relaxed wrap-anywhere text-muted-foreground">
                    {[
                      search ? `Serviço ou nome: ${search}` : '',
                      city ? `Cidade: ${city}` : '',
                      state ? `Estado: ${state}` : '',
                    ]
                      .filter(Boolean)
                      .join(' · ')}
                  </p>
                )}

                {result && result.items.length > 0 && (
                  <p className="mt-2 text-sm text-muted-foreground">
                    {result.items.length}{' '}
                    {result.items.length === 1 ? 'profissional nesta página' : 'profissionais nesta página'}
                  </p>
                )}
              </div>

              {(filtered || page > 1) && (
                <Link
                  href="/profissionais"
                  className="inline-flex min-h-11 items-center text-sm font-medium text-primary hover:underline"
                >
                  Limpar filtros
                </Link>
              )}
            </div>

            {!result ? (
              <div className="mt-6 rounded-xl border border-border bg-card p-6 text-center sm:p-10">
                <h3 className="font-heading text-lg font-semibold">A vitrine está temporariamente indisponível</h3>

                <p className="mt-2 text-sm text-muted-foreground">
                  Não foi possível carregar os profissionais. Tente novamente em instantes.
                </p>

                <a
                  href={publicDirectoryHref(query)}
                  className="mt-5 inline-flex min-h-11 items-center rounded-lg border border-border px-4 text-sm font-medium hover:bg-muted"
                >
                  Tentar novamente
                </a>
              </div>
            ) : result.items.length === 0 ? (
              <div className="mt-6 rounded-xl border border-border bg-card p-6 text-center sm:p-10">
                <Search aria-hidden="true" className="mx-auto size-6 text-muted-foreground" />

                <h3 className="mt-3 font-heading text-lg font-semibold">Nenhum profissional encontrado</h3>

                <p className="mt-2 text-sm text-muted-foreground">
                  {filtered
                    ? 'Tente outro serviço ou amplie a região da busca.'
                    : 'Ainda não há profissionais nesta página.'}
                </p>
              </div>
            ) : (
              <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                {result.items.map((professional) => (
                  <ProfessionalCard key={professional.slug} professional={professional} />
                ))}
              </div>
            )}

            {result && (page > 1 || canAdvanceDirectoryPage(query, result.hasMore)) && (
              <nav
                aria-label="Paginação de profissionais"
                className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4"
              >
                {page > 1 ? (
                  <Link
                    href={publicDirectoryHref({ ...query, page: page - 1 })}
                    className="inline-flex min-h-11 items-center gap-2 text-sm font-medium text-primary"
                  >
                    <ArrowLeft aria-hidden="true" className="size-4" />
                    Anterior
                  </Link>
                ) : (
                  <span />
                )}

                <span aria-current="page" className="text-sm text-muted-foreground">
                  Página {page}
                </span>

                {canAdvanceDirectoryPage(query, result.hasMore) ? (
                  <Link
                    href={publicDirectoryHref({ ...query, page: page + 1 })}
                    className="inline-flex min-h-11 items-center gap-2 text-sm font-medium text-primary"
                  >
                    Próxima
                    <ArrowRight aria-hidden="true" className="size-4" />
                  </Link>
                ) : (
                  <span />
                )}
              </nav>
            )}
          </div>
        </section>
      </main>

      <MarketingFooter />
    </div>
  );
}
