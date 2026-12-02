import { CircleDollarSign, Pencil, X } from 'lucide-react';

import { DetailHeading } from '@/components/detailHeading';
import { Button } from '@/components/ui/button';
import { ReceivableStatusBadge } from '@/modules/receivables/components/receivableStatusBadge';
import { getReceivableKindLabel } from '@/modules/receivables/constants/receivable.constants';
import type { Receivable } from '@/modules/receivables/types/receivable.types';
import { formatDate } from '@/shared/formatters/date.formatter';

interface ReceivableDetailsHeaderProps {
  receivable: Receivable;
  editable: boolean;
  canReceive: boolean;
  canCancel: boolean;
  onEdit: () => void;
  onReceive: () => void;
  onCancel: () => void;
}

export function ReceivableDetailsHeader({
  receivable,
  editable,
  canReceive,
  canCancel,
  onEdit,
  onReceive,
  onCancel,
}: ReceivableDetailsHeaderProps) {
  return (
    <header className="mt-6">
      <div className="flex flex-col gap-5 xl:flex-row xl:items-start xl:justify-between">
        <DetailHeading
          title={receivable.title}
          status={<ReceivableStatusBadge status={receivable.status} overdue={receivable.overdue} />}
        >
          {receivable.customerName} · {getReceivableKindLabel(receivable.kind)} · vencimento{' '}
          {formatDate(receivable.dueAt)}
        </DetailHeading>

        {canReceive && (
          <Button type="button" onClick={onReceive} className="min-h-11 cursor-pointer">
            <CircleDollarSign aria-hidden="true" className="size-4" />
            Registrar pagamento
          </Button>
        )}
      </div>

      {(editable || canCancel) && (
        <div className="mt-5 flex flex-wrap items-center gap-2 border-y border-border py-2">
          {editable && (
            <Button type="button" variant="ghost" onClick={onEdit} className="min-h-11 cursor-pointer">
              <Pencil aria-hidden="true" className="size-4" />
              Editar
            </Button>
          )}

          {canCancel && (
            <Button
              type="button"
              variant="ghost"
              onClick={onCancel}
              className="min-h-11 cursor-pointer text-destructive hover:bg-destructive/10 hover:text-destructive sm:ml-auto"
            >
              <X aria-hidden="true" className="size-4" />
              Cancelar recebível
            </Button>
          )}
        </div>
      )}
    </header>
  );
}
