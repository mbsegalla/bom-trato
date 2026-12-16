import { Plus } from 'lucide-react';
import Link from 'next/link';

export function DashboardHeader({ showCreate }: { showCreate: boolean }) {
  return (
    <div className="flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between">
      <div>
        <h1 className="font-heading text-2xl font-semibold tracking-tight sm:text-3xl">Seu dia, mais organizado.</h1>
        <p className="mt-2 text-muted-foreground">
          Acompanhe seus recebimentos, serviços e prioridades em um só lugar.
        </p>
      </div>

      {showCreate && (
        <Link
          href="/quotes?new=1"
          className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
        >
          <Plus aria-hidden="true" className="size-5" />
          Novo orçamento
        </Link>
      )}
    </div>
  );
}
