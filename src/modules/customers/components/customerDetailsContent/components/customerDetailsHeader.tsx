import { Archive, ArchiveRestore, LoaderCircle, Pencil } from 'lucide-react';

import { DetailHeading } from '@/components/detailHeading';
import { Button } from '@/components/ui/button';
import type { CustomerOverview } from '@/modules/customers/types/customer.types';
import { formatDate } from '@/shared/formatters/date.formatter';

interface CustomerDetailsHeaderProps {
  customer: NonNullable<CustomerOverview['customer']>;
  changingStatus: boolean;
  onEdit: () => void;
  onArchive: () => void;
  onRestore: () => void;
}

export function CustomerDetailsHeader({
  customer,
  changingStatus,
  onEdit,
  onArchive,
  onRestore,
}: CustomerDetailsHeaderProps) {
  return (
    <header className="mt-6">
      <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
        <DetailHeading
          title={customer.name}
          status={
            <>
              {customer.archivedAt ? (
                <span className="rounded-full bg-muted px-3 py-1 text-xs font-medium text-muted-foreground">
                  Arquivado
                </span>
              ) : (
                <span className="rounded-full bg-success-surface px-3 py-1 text-xs font-medium text-success">
                  Ativo
                </span>
              )}
            </>
          }
        >
          Cliente desde {formatDate(customer.createdAt)}
        </DetailHeading>

        {customer.archivedAt ? (
          <Button type="button" disabled={changingStatus} onClick={onRestore} className="min-h-11 cursor-pointer">
            {changingStatus ? (
              <LoaderCircle aria-hidden="true" className="size-4 animate-spin" />
            ) : (
              <ArchiveRestore aria-hidden="true" className="size-4" />
            )}
            Restaurar cliente
          </Button>
        ) : (
          <Button type="button" onClick={onEdit} className="min-h-11 cursor-pointer">
            <Pencil aria-hidden="true" className="size-4" />
            Editar cliente
          </Button>
        )}
      </div>

      {!customer.archivedAt && (
        <div className="mt-5 flex border-y border-border py-2">
          <Button
            type="button"
            variant="ghost"
            disabled={changingStatus}
            onClick={onArchive}
            className="min-h-11 cursor-pointer text-destructive hover:bg-destructive/10 hover:text-destructive"
          >
            <Archive aria-hidden="true" className="size-4" />
            Arquivar cliente
          </Button>
        </div>
      )}
    </header>
  );
}
