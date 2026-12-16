'use client';

import { ArrowRight } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import type { ComponentProps } from 'react';
import { useEffect, useState } from 'react';

import { ListPagination } from '@/components/listPagination';
import { ListSearchToolbar } from '@/components/listSearchToolbar';
import { RequestErrorState } from '@/components/requestErrorState';
import { ResponsiveTable } from '@/components/responsiveTable';
import { ListContentSkeleton } from '@/components/skeletons/dataLoadingSkeletons';
import { cn } from '@/lib/utils';
import { useApp } from '@/modules/app/components/appProvider';
import { SessionError } from '@/modules/auth/services/session.service';
import { formatDate } from '@/shared/formatters/date.formatter';
import { getRequestErrorMessage } from '@/shared/http/requestError';

import { listLeads } from '../services/lead.service';
import type { LeadPage, LeadStatus } from '../types/lead.types';

const statuses: Array<{ value: '' | LeadStatus; label: string }> = [
  { value: '', label: 'Todas' },
  { value: 'NEW', label: 'Novas' },
  { value: 'CONTACTED', label: 'Contatadas' },
  { value: 'CONVERTED', label: 'Convertidas' },
  { value: 'ARCHIVED', label: 'Arquivadas' },
];

function statusLabel(status: LeadStatus): string {
  switch (status) {
    case 'NEW':
      return 'Nova';
    case 'CONTACTED':
      return 'Contatada';
    case 'CONVERTED':
      return 'Convertida';
    case 'ARCHIVED':
      return 'Arquivada';
  }
}

function statusClassName(status: LeadStatus): string {
  switch (status) {
    case 'NEW':
      return 'bg-brand-muted text-primary';
    case 'CONTACTED':
      return 'bg-info-surface text-info';
    case 'CONVERTED':
      return 'bg-success-surface text-success';
    case 'ARCHIVED':
      return 'bg-muted text-muted-foreground';
  }
}

export function LeadsContent() {
  const { activeOrganization } = useApp();

  return <OrganizationLeadsContent key={activeOrganization.id} organizationId={activeOrganization.id} />;
}

function OrganizationLeadsContent({ organizationId }: { organizationId: string }) {
  const router = useRouter();

  const [searchDraft, setSearchDraft] = useState('');
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState<'' | LeadStatus>('');
  const [page, setPage] = useState(1);
  const [data, setData] = useState<LeadPage | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [refreshVersion, setRefreshVersion] = useState(0);

  useEffect(() => {
    let active = true;

    void listLeads(organizationId, {
      page,
      status: status || undefined,
      search,
    })
      .then((result) => {
        if (!active) return;

        setData(result);
        setError(null);
      })
      .catch((cause: unknown) => {
        if (!active) return;

        if (cause instanceof SessionError && cause.status === 401) {
          router.replace('/login');
          return;
        }

        setError(getRequestErrorMessage(cause, 'Não foi possível carregar as oportunidades.'));
      });

    return () => {
      active = false;
    };
  }, [organizationId, page, refreshVersion, router, search, status]);

  const handleSearch: NonNullable<ComponentProps<'form'>['onSubmit']> = (event) => {
    event.preventDefault();
    setPage(1);
    setSearch(searchDraft.trim());
  };

  function handleStatusChange(nextStatus: '' | LeadStatus): void {
    setStatus(nextStatus);
    setPage(1);
  }

  function clearSearch(): void {
    setSearchDraft('');
    setSearch('');
    setPage(1);
  }

  return (
    <div className="mx-auto max-w-7xl">
      <div>
        <p className="text-sm font-medium text-primary">Vitrine</p>

        <h1 className="mt-2 font-heading text-3xl font-semibold tracking-tight sm:text-4xl">Oportunidades</h1>

        <p className="mt-2 text-muted-foreground">
          Acompanhe pessoas que solicitaram orçamento através da sua vitrine.
        </p>
      </div>

      <section className="mt-8">
        <ListSearchToolbar
          searchLabel="Buscar oportunidades"
          statusLabel="Status das oportunidades"
          placeholder="Buscar por nome, contato ou serviço..."
          maxSearchLength={null}
          searchDraft={searchDraft}
          search={search}
          status={status}
          statuses={statuses}
          onSearchDraftChange={setSearchDraft}
          onSubmitSearch={handleSearch}
          onClearSearch={clearSearch}
          onStatusChange={handleStatusChange}
        />

        {error ? (
          <RequestErrorState
            message={error}
            onRetry={() => {
              setError(null);
              setData(null);
              setRefreshVersion((value) => value + 1);
            }}
            className="rounded-none border-0 border-b bg-transparent"
          />
        ) : !data ? (
          <ListContentSkeleton columns={5} rows={6} label="Carregando oportunidades" />
        ) : data.items.length === 0 ? (
          <div className="border-b border-border py-10">
            <h2 className="font-heading text-lg font-semibold">Nenhuma oportunidade encontrada</h2>

            <p className="mt-1 text-sm text-muted-foreground">
              {search
                ? 'Tente outro termo ou limpe a busca.'
                : 'Novas solicitações feitas pela sua vitrine aparecerão aqui.'}
            </p>
          </div>
        ) : (
          <>
            <ResponsiveTable label="Oportunidades">
              <table className="w-full min-w-190 border-collapse">
                <caption className="sr-only">Oportunidades</caption>
                <thead>
                  <tr className="border-b border-border bg-muted/30 text-left text-xs font-medium text-muted-foreground">
                    <th scope="col" className="px-3 py-3 sm:px-4">
                      Contato
                    </th>
                    <th scope="col" className="px-3 py-3 sm:px-4">
                      Serviço
                    </th>
                    <th scope="col" className="px-3 py-3 sm:px-4">
                      Status
                    </th>
                    <th scope="col" className="px-3 py-3 sm:px-4">
                      Recebida em
                    </th>
                    <th scope="col" className="w-14 px-3 py-3 sm:px-4">
                      <span className="sr-only">Abrir</span>
                    </th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-border">
                  {data.items.map((lead) => (
                    <tr key={lead.id} className="transition-colors hover:bg-muted/30">
                      <td className="px-3 py-3 sm:px-4">
                        <Link href={`/leads/${lead.id}`} className="font-medium hover:text-primary hover:underline">
                          {lead.name}
                        </Link>

                        <p className="mt-1 text-xs text-muted-foreground">{lead.email ?? lead.phone}</p>
                      </td>

                      <td className="px-3 py-3 text-sm text-muted-foreground sm:px-4">
                        {lead.requestedServiceName ?? 'Não informado'}
                      </td>

                      <td className="px-3 py-3 sm:px-4">
                        <span
                          className={cn(
                            'inline-flex rounded-full px-3 py-1 text-xs font-medium',
                            statusClassName(lead.status),
                          )}
                        >
                          {statusLabel(lead.status)}
                        </span>
                      </td>

                      <td className="px-3 py-3 text-sm text-muted-foreground sm:px-4">{formatDate(lead.createdAt)}</td>

                      <td className="px-3 py-3 text-right sm:px-4">
                        <Link
                          href={`/leads/${lead.id}`}
                          aria-label={`Abrir oportunidade de ${lead.name}`}
                          className="inline-flex size-11 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                        >
                          <ArrowRight aria-hidden="true" className="size-4" />
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </ResponsiveTable>

            <ListPagination
              page={data.page}
              hasMore={data.hasMore}
              onPrevious={() => setPage((value) => Math.max(1, value - 1))}
              onNext={() => setPage((value) => value + 1)}
            />
          </>
        )}
      </section>
    </div>
  );
}
