'use client';

import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';

import { RequestErrorState } from '@/components/requestErrorState';
import { DetailContentSkeleton } from '@/components/skeletons/dataLoadingSkeletons';
import { ConfirmationDialog } from '@/components/ui/confirmationDialog';
import { useApp } from '@/modules/app/components/appProvider';
import { SessionError } from '@/modules/auth/services/session.service';
import { QuoteDetailsFormPanel } from '@/modules/quotes/components/quoteDetailsFormPanel';
import { QuoteItemFormPanel } from '@/modules/quotes/components/quoteItemFormPanel';
import { QuoteStatusHistory } from '@/modules/quotes/components/quoteStatusHistory';
import { isQuoteExpired, isQuoteValidityExpired } from '@/modules/quotes/constants/quote.constants';
import type { QuoteConfirmation } from '@/modules/quotes/helpers/quoteConfirmation.helper';
import { getQuoteConfirmationContent } from '@/modules/quotes/helpers/quoteConfirmation.helper';
import { createQuoteWhatsAppMessage, createQuoteWhatsAppUrl } from '@/modules/quotes/helpers/quoteWhatsapp.helper';
import {
  approveQuote,
  cancelQuote,
  createQuoteShare,
  declineQuote,
  downloadQuotePdf,
  getQuote,
  removeQuoteItem,
  reviseQuote,
  revokeQuoteShare,
  sendQuote,
} from '@/modules/quotes/services/quote.service';
import type { Quote, QuoteItem } from '@/modules/quotes/types/quote.types';
import { getRequestErrorMessage } from '@/shared/http/requestError';

import { QuoteChangeRequestNotice } from './components/quoteChangeRequestNotice';
import { QuoteDetailsHeader } from './components/quoteDetailsHeader';
import { QuoteItemsSection } from './components/quoteItemsSection';
import { QuoteShareSection } from './components/quoteShareSection';
import { QuoteSummarySidebar } from './components/quoteSummarySidebar';

export function QuoteDetailsContent({ quoteId }: { quoteId: string }) {
  const { activeOrganization } = useApp();
  return (
    <OrganizationQuoteDetails
      key={`${activeOrganization.id}:${quoteId}`}
      organizationId={activeOrganization.id}
      quoteId={quoteId}
    />
  );
}

function OrganizationQuoteDetails({ organizationId, quoteId }: { organizationId: string; quoteId: string }) {
  const router = useRouter();
  const [refreshVersion, setRefreshVersion] = useState(0);
  const [quote, setQuote] = useState<Quote | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [editingDetails, setEditingDetails] = useState(false);
  const [editingItem, setEditingItem] = useState<QuoteItem | undefined>();
  const [itemPanelOpen, setItemPanelOpen] = useState(false);
  const [confirmation, setConfirmation] = useState<QuoteConfirmation | null>(null);
  const [operationLoading, setOperationLoading] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);
  const [downloadingPdf, setDownloadingPdf] = useState(false);
  const [shareUrl, setShareUrl] = useState<string | null>(null);
  const [shareMessage, setShareMessage] = useState<string | null>(null);
  const [sharing, setSharing] = useState(false);

  useEffect(() => {
    let active = true;

    void getQuote(organizationId, quoteId)
      .then((result) => {
        if (active) {
          setLoadError(null);
          setQuote(result);
        }
      })
      .catch((cause: unknown) => {
        if (!active) return;

        if (cause instanceof SessionError && cause.status === 401) {
          router.replace('/login');
          return;
        }

        setLoadError(getRequestErrorMessage(cause, 'Não foi possível carregar o orçamento.'));
      });

    return () => {
      active = false;
    };
  }, [organizationId, quoteId, refreshVersion, router]);

  function applyQuote(updated: Quote): void {
    setQuote((current) => ({
      ...updated,
      changeRequest: updated.changeRequest ?? current?.changeRequest ?? null,
    }));
    setActionError(null);
  }

  async function executeConfirmation(): Promise<void> {
    if (!quote || !confirmation || operationLoading) return;

    setOperationLoading(true);
    setActionError(null);

    const successMessages: Record<QuoteConfirmation['kind'], string> = {
      APPROVE: 'Orçamento aprovado com sucesso.',
      DECLINE: 'Orçamento recusado.',
      CANCEL: 'Orçamento cancelado.',
      REVISE: 'Revisão criada. Edite o orçamento antes de reenviar.',
      REMOVE_ITEM: 'Item removido do orçamento.',
    };

    try {
      let updated: Quote;

      switch (confirmation.kind) {
        case 'REVISE':
          updated = await reviseQuote(organizationId, quote.id, quote.version);
          setShareUrl(null);
          setShareMessage(null);
          break;
        case 'APPROVE':
          updated = await approveQuote(organizationId, quote.id, quote.version);
          break;
        case 'DECLINE':
          updated = await declineQuote(organizationId, quote.id, quote.version);
          break;
        case 'CANCEL':
          updated = await cancelQuote(organizationId, quote.id, quote.version);
          break;
        case 'REMOVE_ITEM':
          updated = await removeQuoteItem(organizationId, quote.id, confirmation.item.id, quote.version);
          break;
      }

      applyQuote(updated);
      setConfirmation(null);
      toast.success(successMessages[confirmation.kind]);
    } catch (cause: unknown) {
      if (confirmation.kind === 'REVISE') setConfirmation(null);

      const message = getRequestErrorMessage(cause, 'Não foi possível concluir a operação.');

      setActionError(message);
      toast.error(message);
    } finally {
      setOperationLoading(false);
    }
  }

  async function handlePdf(): Promise<void> {
    if (!quote || downloadingPdf) return;

    setDownloadingPdf(true);
    setActionError(null);

    try {
      const file = await downloadQuotePdf(organizationId, quote.id);
      const url = URL.createObjectURL(file.blob);
      const anchor = document.createElement('a');
      anchor.href = url;
      anchor.download = file.filename;
      anchor.click();
      URL.revokeObjectURL(url);
    } catch (cause: unknown) {
      const message = getRequestErrorMessage(cause, 'Não foi possível baixar o PDF.');

      setActionError(message);
      toast.error(message);
    } finally {
      setDownloadingPdf(false);
    }
  }

  function handleWhatsApp(url: string): void {
    if (!quote) return;

    const message = createQuoteWhatsAppMessage(quote, url);

    const whatsappUrl = createQuoteWhatsAppUrl(quote.customerPhone, message);

    window.open(whatsappUrl, '_blank', 'noopener,noreferrer');
  }

  async function copyShareUrl(url: string): Promise<void> {
    try {
      await navigator.clipboard.writeText(url);

      setShareMessage('Link copiado.');
      toast.success('Link copiado.');
    } catch {
      setShareMessage('Link criado. Copie manualmente abaixo.');
      toast.error('Não foi possível copiar o link automaticamente.');
    }
  }

  function getQuoteShareExpiration(quote: Quote): string {
    const maxExpiration = Date.now() + 7 * 24 * 60 * 60 * 1000 - 60_000;

    const expiresAt =
      quote.validUntil === null
        ? new Date(maxExpiration)
        : new Date(Math.min(maxExpiration, quote.validUntil.getTime()));

    return expiresAt.toISOString();
  }

  async function handleCreateShare(): Promise<void> {
    if (!quote || sharing) return;

    setSharing(true);
    setActionError(null);
    setShareMessage(null);

    try {
      const share = await createQuoteShare(organizationId, quote.id, quote.version, getQuoteShareExpiration(quote));

      setShareUrl(share.url);

      await copyShareUrl(share.url);
    } catch (cause: unknown) {
      const message = getRequestErrorMessage(cause, 'Não foi possível gerar o link.');

      setActionError(message);
      toast.error(message);
    } finally {
      setSharing(false);
    }
  }

  async function handleRevokeShare(): Promise<void> {
    if (!quote || sharing) return;

    setSharing(true);
    setActionError(null);

    try {
      await revokeQuoteShare(organizationId, quote.id);

      setShareUrl(null);
      setShareMessage('Links de compartilhamento revogados.');

      toast.success('Links de compartilhamento revogados.');
    } catch (cause: unknown) {
      const message = getRequestErrorMessage(cause, 'Não foi possível revogar o link.');

      setActionError(message);
      toast.error(message);
    } finally {
      setSharing(false);
    }
  }

  async function handleSendQuoteToWhatsApp(): Promise<void> {
    if (!quote || operationLoading || sharing) {
      return;
    }

    const whatsappWindow = window.open('about:blank', '_blank');

    if (whatsappWindow !== null) {
      whatsappWindow.opener = null;
    }

    setOperationLoading(true);
    setSharing(true);
    setActionError(null);
    setShareMessage(null);

    try {
      let sentQuote = quote;

      if (sentQuote.status === 'DRAFT') {
        sentQuote = await sendQuote(organizationId, sentQuote.id, sentQuote.version);

        applyQuote(sentQuote);
      }

      if (sentQuote.status !== 'SENT') {
        throw new Error('Este orçamento não pode mais ser enviado.');
      }

      const share = await createQuoteShare(
        organizationId,
        sentQuote.id,
        sentQuote.version,
        getQuoteShareExpiration(sentQuote),
      );

      setShareUrl(share.url);

      const message = createQuoteWhatsAppMessage(sentQuote, share.url);

      const whatsappUrl = createQuoteWhatsAppUrl(sentQuote.customerPhone, message);

      setShareMessage('Orçamento preparado para envio.');
      toast.success('Orçamento preparado para envio.');

      if (whatsappWindow !== null) {
        whatsappWindow.location.href = whatsappUrl;
      } else {
        window.location.assign(whatsappUrl);
      }
    } catch (cause: unknown) {
      whatsappWindow?.close();

      const message = getRequestErrorMessage(cause, 'Não foi possível preparar o orçamento para envio.');

      setActionError(message);
      toast.error(message);
    } finally {
      setOperationLoading(false);
      setSharing(false);
    }
  }

  if (loadError)
    return (
      <div className="mx-auto max-w-7xl">
        <Link href="/quotes" className="inline-flex items-center gap-2 text-sm font-medium text-primary">
          <ArrowLeft aria-hidden="true" className="size-4" />
          Voltar para orçamentos
        </Link>

        <RequestErrorState
          message={loadError}
          onRetry={() => setRefreshVersion((value) => value + 1)}
          className="mt-6"
        />
      </div>
    );
  if (!quote) return <DetailContentSkeleton label="Carregando orçamento" />;

  const approved = quote.status === 'APPROVED';
  const draft = quote.status === 'DRAFT';
  const sent = quote.status === 'SENT';
  const changeRequested = sent && quote.changeRequest?.quoteVersion === quote.version;
  const revising = draft && quote.changeRequest !== null;
  const needsNewValidity = revising && isQuoteValidityExpired(quote.validUntil);
  const expired = isQuoteExpired(quote.status, quote.validUntil);
  const confirmationContent = getQuoteConfirmationContent(confirmation);

  return (
    <div className="mx-auto max-w-7xl">
      <Link href="/quotes" className="inline-flex items-center gap-2 text-sm font-medium text-primary hover:underline">
        <ArrowLeft aria-hidden="true" className="size-4" />
        Voltar para orçamentos
      </Link>
      <QuoteDetailsHeader
        quote={quote}
        organizationId={organizationId}
        draft={draft}
        sent={sent}
        changeRequested={changeRequested}
        revising={revising}
        needsNewValidity={needsNewValidity}
        approved={approved}
        expired={expired}
        downloadingPdf={downloadingPdf}
        sending={operationLoading || sharing}
        onPdf={() => void handlePdf()}
        onEdit={() => setEditingDetails(true)}
        onSend={() => void handleSendQuoteToWhatsApp()}
        onApprove={() => setConfirmation({ kind: 'APPROVE' })}
        onDecline={() => setConfirmation({ kind: 'DECLINE' })}
        onCancel={() => setConfirmation({ kind: 'CANCEL' })}
      />

      {actionError && (
        <p
          role="alert"
          className="mt-5 border-l-2 border-destructive bg-destructive/5 px-4 py-3 text-sm text-destructive"
        >
          {actionError}
        </p>
      )}

      <QuoteChangeRequestNotice
        quote={quote}
        changeRequested={changeRequested}
        revising={revising}
        needsNewValidity={needsNewValidity}
        busy={operationLoading || sharing}
        onRevise={() => setConfirmation({ kind: 'REVISE' })}
      />

      {sent && !expired && !changeRequested && (
        <QuoteShareSection
          shareUrl={shareUrl}
          shareMessage={shareMessage}
          sharing={sharing}
          onCreate={() => void handleCreateShare()}
          onRevoke={() => void handleRevokeShare()}
          onCopy={(url) => void copyShareUrl(url)}
          onWhatsApp={handleWhatsApp}
        />
      )}

      <div className="mt-6 grid gap-5 lg:grid-cols-[1.5fr_0.8fr]">
        <QuoteItemsSection
          quote={quote}
          draft={draft}
          onAdd={() => {
            setEditingItem(undefined);
            setItemPanelOpen(true);
          }}
          onEdit={(item) => {
            setEditingItem(item);
            setItemPanelOpen(true);
          }}
          onRemove={(item) => setConfirmation({ kind: 'REMOVE_ITEM', item })}
        />
        <QuoteSummarySidebar quote={quote} />
      </div>

      <div className="mt-10 border-t border-border pt-8">
        <QuoteStatusHistory
          organizationId={organizationId}
          quoteId={quote.id}
          quoteVersion={quote.version}
          previousRequest={changeRequested || revising ? null : quote.changeRequest}
        />
      </div>

      {editingDetails && (
        <QuoteDetailsFormPanel quote={quote} onClose={() => setEditingDetails(false)} onSaved={applyQuote} />
      )}

      {itemPanelOpen && (
        <QuoteItemFormPanel
          quote={quote}
          item={editingItem}
          onClose={() => {
            setEditingItem(undefined);
            setItemPanelOpen(false);
          }}
          onSaved={applyQuote}
        />
      )}

      {confirmation && confirmationContent && (
        <ConfirmationDialog
          title={confirmationContent.title}
          description={confirmationContent.description}
          confirmLabel={confirmationContent.confirmLabel}
          destructive={confirmationContent.destructive}
          loading={operationLoading}
          onCancel={() => setConfirmation(null)}
          onConfirm={() => void executeConfirmation()}
        />
      )}
    </div>
  );
}
