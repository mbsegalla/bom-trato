'use client';

import { History } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';

import { HistoryRowsSkeleton } from '@/components/skeletons/dataLoadingSkeletons';
import { SessionError } from '@/modules/auth/services/session.service';
import { formatDateTime } from '@/shared/formatters/date.formatter';

import { getQuoteStatusLabel } from '../constants/quote.constants';
import { getQuoteStatusHistory } from '../services/quote.service';
import type { Quote, QuoteStatusHistory as QuoteStatusHistoryItem } from '../types/quote.types';

import { QuoteRevisionDetails } from './quoteRevisionDetails';

interface QuoteStatusHistoryProps {
  organizationId: string;
  quoteId: string;
  quoteVersion: number;
  previousRequest: Quote['changeRequest'];
}

interface HistoryState {
  requestKey: string;
  data: QuoteStatusHistoryItem[];
}

export function QuoteStatusHistory({
  organizationId,
  quoteId,
  quoteVersion,
  previousRequest,
}: QuoteStatusHistoryProps) {
  const router = useRouter();

  const [state, setState] = useState<HistoryState | null>(null);
  const [error, setError] = useState<string | null>(null);

  const requestKey = `${organizationId}:${quoteId}:${quoteVersion}`;

  useEffect(() => {
    let active = true;

    void getQuoteStatusHistory(organizationId, quoteId, quoteVersion)
      .then((result) => {
        if (!active) {
          return;
        }

        setError(null);

        setState({
          requestKey,
          data: result,
        });
      })
      .catch((cause: unknown) => {
        if (!active) {
          return;
        }

        if (cause instanceof SessionError && cause.status === 401) {
          router.replace('/login');
          return;
        }

        setError(cause instanceof Error ? cause.message : 'Não foi possível carregar o histórico.');
      });

    return () => {
      active = false;
    };
  }, [organizationId, quoteId, quoteVersion, requestKey, router]);

  const history = state?.requestKey === requestKey ? state.data : null;
  const requestInHistory =
    previousRequest && history?.some((entry) => entry.previousProposal?.version === previousRequest.quoteVersion);

  return (
    <section>
      <div className="flex items-center gap-3">
        <History aria-hidden="true" className="size-5 text-primary" />
        <h2 className="font-heading text-lg font-semibold">Histórico</h2>
      </div>

      {error ? (
        <p className="mt-5 text-sm text-destructive">{error}</p>
      ) : !history ? (
        <HistoryRowsSkeleton label="Carregando histórico do orçamento" />
      ) : (
        <div className="mt-5 space-y-5">
          {previousRequest && !requestInHistory && (
            <div className="rounded-xl border border-border p-4 text-sm">
              <p className="font-medium">Solicitação de alteração da versão {previousRequest.quoteVersion}</p>
              <p className="mt-1 text-xs text-muted-foreground">{formatDateTime(previousRequest.requestedAt)}</p>
              <p className="mt-2 wrap-break-word whitespace-pre-wrap">{previousRequest.message}</p>
            </div>
          )}

          {history.map((entry) => (
            <div key={entry.id} className="relative pl-5">
              <span className="absolute top-1.5 left-0 size-2 rounded-full bg-primary" />

              <p className="text-sm font-medium">
                {entry.fromStatus === null
                  ? `Criado como ${getQuoteStatusLabel(entry.toStatus)}`
                  : `${getQuoteStatusLabel(entry.fromStatus)} → ${getQuoteStatusLabel(entry.toStatus)}`}
              </p>

              <p className="mt-1 text-xs text-muted-foreground">
                {formatDateTime(entry.createdAt)} · versão {entry.version}
              </p>

              {entry.previousProposal && <QuoteRevisionDetails proposal={entry.previousProposal} />}
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
