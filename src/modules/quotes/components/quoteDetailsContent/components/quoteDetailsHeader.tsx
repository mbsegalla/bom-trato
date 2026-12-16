import { Check, Download, LoaderCircle, Pencil, Send, X } from 'lucide-react';

import { DetailHeading } from '@/components/detailHeading';
import { Button } from '@/components/ui/button';
import { QuoteStatusBadge } from '@/modules/quotes/components/quoteStatusBadge';
import type { Quote } from '@/modules/quotes/types/quote.types';
import { QuoteWorkOrderAction } from '@/modules/workOrders/components/quoteWorkOrderAction';

interface QuoteDetailsHeaderProps {
  quote: Quote;
  organizationId: string;
  draft: boolean;
  sent: boolean;
  changeRequested: boolean;
  revising: boolean;
  needsNewValidity: boolean;
  approved: boolean;
  expired: boolean;
  downloadingPdf: boolean;
  sending: boolean;
  onPdf: () => void;
  onEdit: () => void;
  onSend: () => void;
  onApprove: () => void;
  onDecline: () => void;
  onCancel: () => void;
}

export function QuoteDetailsHeader({
  quote,
  organizationId,
  draft,
  sent,
  changeRequested,
  revising,
  needsNewValidity,
  approved,
  expired,
  downloadingPdf,
  sending,
  onPdf,
  onEdit,
  onSend,
  onApprove,
  onDecline,
  onCancel,
}: QuoteDetailsHeaderProps) {
  const hasSecondaryActions = draft || sent;

  return (
    <header className="mt-6">
      <div className="flex flex-col gap-5 xl:flex-row xl:items-start xl:justify-between">
        <DetailHeading
          title={quote.title}
          status={
            <QuoteStatusBadge status={quote.status} validUntil={quote.validUntil} changeRequested={changeRequested} />
          }
        >
          {quote.customerName} · versão {quote.version}
        </DetailHeading>

        <div className="flex flex-wrap items-center gap-2">
          {approved && <QuoteWorkOrderAction organizationId={organizationId} quoteId={quote.id} />}

          {draft && (
            <Button
              type="button"
              disabled={quote.items.length === 0 || sending || needsNewValidity}
              onClick={onSend}
              className="min-h-11 cursor-pointer"
            >
              {sending ? (
                <LoaderCircle aria-hidden="true" className="size-4 animate-spin" />
              ) : (
                <Send aria-hidden="true" className="size-4" />
              )}

              {sending ? 'Preparando...' : revising ? 'Reenviar orçamento' : 'Enviar orçamento'}
            </Button>
          )}

          {sent && !expired && !changeRequested && (
            <Button type="button" onClick={onApprove} className="min-h-11 cursor-pointer">
              <Check aria-hidden="true" className="size-4" />
              Registrar aprovação
            </Button>
          )}
        </div>
      </div>

      <div className="mt-5 flex flex-wrap items-center gap-2 border-y border-border py-2">
        <Button
          type="button"
          variant="ghost"
          disabled={downloadingPdf}
          onClick={onPdf}
          className="min-h-11 cursor-pointer"
        >
          {downloadingPdf ? (
            <LoaderCircle aria-hidden="true" className="size-4 animate-spin" />
          ) : (
            <Download aria-hidden="true" className="size-4" />
          )}
          PDF
        </Button>

        {draft && (
          <Button type="button" variant="ghost" onClick={onEdit} className="min-h-11 cursor-pointer">
            <Pencil aria-hidden="true" className="size-4" />
            Editar
          </Button>
        )}

        {sent && !expired && !changeRequested && (
          <Button type="button" variant="ghost" onClick={onDecline} className="min-h-11 cursor-pointer">
            <X aria-hidden="true" className="size-4" />
            Registrar recusa
          </Button>
        )}

        {hasSecondaryActions && (
          <Button
            type="button"
            variant="ghost"
            onClick={onCancel}
            className="min-h-11 cursor-pointer text-destructive hover:bg-destructive/10 hover:text-destructive sm:ml-auto"
          >
            Cancelar orçamento
          </Button>
        )}
      </div>
    </header>
  );
}
