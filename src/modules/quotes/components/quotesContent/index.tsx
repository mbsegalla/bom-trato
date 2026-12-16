'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useState } from 'react';

import { FilteredListEmptyState } from '@/components/filteredListEmptyState';
import { RequestErrorState } from '@/components/requestErrorState';
import { ListContentSkeleton } from '@/components/skeletons/dataLoadingSkeletons';
import { useApp } from '@/modules/app/components/appProvider';
import { SessionError } from '@/modules/auth/services/session.service';
import { QuoteCreatePanel } from '@/modules/quotes/components/quoteCreatePanel';
import { QuoteExpressCreatePanel } from '@/modules/quotes/components/quoteExpressCreatePanel';
import { listQuotes } from '@/modules/quotes/services/quote.service';
import type { QuoteListStatus, QuotePage } from '@/modules/quotes/types/quote.types';
import { getRequestErrorMessage } from '@/shared/http/requestError';

import { QuotesEmptyState } from './components/quotesEmptyState';
import { QuotesFilters } from './components/quotesFilters';
import { QuotesHeader } from './components/quotesHeader';
import { QuotesTable } from './components/quotesTable';

interface QuoteListState {
  requestKey: string;
  data: QuotePage;
}

type CreateMode = 'EXPRESS' | 'STANDARD';

export function QuotesContent() {
  const { activeOrganization } = useApp();

  return <OrganizationQuotesContent key={activeOrganization.id} organizationId={activeOrganization.id} />;
}

function OrganizationQuotesContent({ organizationId }: { organizationId: string }) {
  const router = useRouter();

  const searchParams = useSearchParams();

  const [page, setPage] = useState(1);
  const [status, setStatus] = useState<QuoteListStatus>('ALL');
  const [refreshVersion, setRefreshVersion] = useState(0);
  const [createOpen, setCreateOpen] = useState(() => searchParams.get('new') === '1');
  const [createMode, setCreateMode] = useState<CreateMode>('EXPRESS');
  const [state, setState] = useState<QuoteListState | null>(null);
  const [error, setError] = useState<string | null>(null);

  const requestKey = `${organizationId}:${page}:${status}:${refreshVersion}`;

  useEffect(() => {
    let active = true;

    void listQuotes(organizationId, { page, status })
      .then((result) => {
        if (!active) return;

        setError(null);
        setState({ requestKey, data: result });
      })
      .catch((cause: unknown) => {
        if (!active) return;

        if (cause instanceof SessionError && cause.status === 401) {
          router.replace('/login');
          return;
        }

        setError(getRequestErrorMessage(cause, 'Não foi possível carregar os orçamentos.'));
      });

    return () => {
      active = false;
    };
  }, [organizationId, page, refreshVersion, requestKey, router, status]);

  const data = state?.requestKey === requestKey ? state.data : null;

  function changeStatus(nextStatus: QuoteListStatus): void {
    setPage(1);
    setStatus(nextStatus);
  }

  function openCreate(): void {
    setCreateMode('EXPRESS');
    setCreateOpen(true);
  }

  function closeCreate(): void {
    setCreateOpen(false);
    setCreateMode('EXPRESS');

    if (searchParams.get('new') === '1') router.replace('/quotes');
  }

  return (
    <div className="mx-auto max-w-7xl">
      <QuotesHeader onCreate={openCreate} />

      <section className="mt-8">
        <QuotesFilters status={status} onChange={changeStatus} />

        {error ? (
          <RequestErrorState
            message={error}
            onRetry={() => setRefreshVersion((value) => value + 1)}
            className="rounded-none border-0 border-b bg-transparent"
          />
        ) : !data ? (
          <ListContentSkeleton columns={6} rows={6} label="Carregando orçamentos" />
        ) : data.items.length === 0 ? (
          status === 'ALL' ? (
            <QuotesEmptyState />
          ) : (
            <FilteredListEmptyState title="Nenhum orçamento encontrado" onClear={() => changeStatus('ALL')} />
          )
        ) : (
          <QuotesTable
            data={data}
            page={page}
            onPrevious={() => setPage((value) => Math.max(1, value - 1))}
            onNext={() => setPage((value) => value + 1)}
          />
        )}
      </section>

      {createOpen &&
        (createMode === 'EXPRESS' ? (
          <QuoteExpressCreatePanel
            organizationId={organizationId}
            onClose={closeCreate}
            onStandard={() => setCreateMode('STANDARD')}
            onCreated={(quote) => router.push(`/quotes/${quote.id}`)}
          />
        ) : (
          <QuoteCreatePanel
            organizationId={organizationId}
            onClose={closeCreate}
            onCreated={(quote) => router.push(`/quotes/${quote.id}`)}
          />
        ))}
    </div>
  );
}
