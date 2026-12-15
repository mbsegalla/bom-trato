import { MessageSquareText, PencilLine } from 'lucide-react';

import { Button } from '@/components/ui/button';
import type { Quote } from '@/modules/quotes/types/quote.types';
import { formatDateTime } from '@/shared/formatters/date.formatter';

interface QuoteChangeRequestNoticeProps {
  quote: Quote;
  changeRequested: boolean;
  revising: boolean;
  needsNewValidity: boolean;
  busy: boolean;
  onRevise(): void;
}

export function QuoteChangeRequestNotice({
  quote,
  changeRequested,
  revising,
  needsNewValidity,
  busy,
  onRevise,
}: QuoteChangeRequestNoticeProps) {
  const request = quote.changeRequest;

  if (!request || (!changeRequested && !revising)) return null;

  return (
    <section className="mt-5 rounded-2xl border border-info/20 bg-info-surface p-5">
      <div className="flex items-start gap-3">
        <MessageSquareText aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-info" />

        <div className="min-w-0">
          <h2 className="font-medium">{revising ? 'Revisão em andamento' : 'Cliente solicitou uma alteração'}</h2>

          <p className="mt-1 text-xs text-muted-foreground">
            Versão {request.quoteVersion} · {formatDateTime(request.requestedAt)}
          </p>

          <p className="mt-3 text-sm wrap-break-word whitespace-pre-wrap">{request.message}</p>

          {changeRequested && (
            <Button type="button" className="mt-4 min-h-11 cursor-pointer" disabled={busy} onClick={onRevise}>
              <PencilLine aria-hidden="true" className="size-4" />
              Criar revisão
            </Button>
          )}

          {revising && (
            <p className="mt-3 text-sm text-muted-foreground">
              {needsNewValidity
                ? 'A validade anterior venceu. Use Editar para atualizar ou remover a validade antes do reenvio.'
                : 'Confira os itens e os valores. Ao reenviar, você vai gerar um novo link para o cliente.'}
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
