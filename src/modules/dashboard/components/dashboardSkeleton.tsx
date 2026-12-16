import { Skeleton } from '@/components/ui/skeleton';

export function DashboardSkeleton() {
  return (
    <div aria-busy="true" aria-label="Carregando visão geral" className="mx-auto max-w-7xl">
      <span role="status" className="sr-only">
        Organizando sua visão geral...
      </span>

      <div aria-hidden="true">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
          <div className="min-w-0">
            <Skeleton className="h-8 w-64 max-w-full motion-reduce:animate-none" />
            <Skeleton className="mt-3 h-4 w-96 max-w-full motion-reduce:animate-none" />
          </div>

          <Skeleton className="h-11 w-40 rounded-xl motion-reduce:animate-none" />
        </div>

        <div className="mt-6 grid overflow-hidden rounded-xl border border-border bg-card sm:grid-cols-3">
          {Array.from({ length: 3 }, (_, index) => (
            <div
              key={index}
              className="border-border p-4 not-first:border-t sm:p-5 sm:not-first:border-t-0 sm:not-first:border-l"
            >
              <Skeleton className="h-4 w-28 max-w-full motion-reduce:animate-none" />
              <Skeleton className="mt-3 h-7 w-32 max-w-full motion-reduce:animate-none" />
              <Skeleton className="mt-2 h-4 w-40 max-w-full motion-reduce:animate-none" />
            </div>
          ))}
        </div>

        <div className="mt-6 grid gap-5 xl:grid-cols-[1fr_1.15fr]">
          <Skeleton className="h-72 rounded-xl motion-reduce:animate-none" />
          <Skeleton className="h-72 rounded-xl motion-reduce:animate-none" />
        </div>

        <div className="mt-6 rounded-xl border border-border bg-card p-4 sm:p-6">
          <Skeleton className="h-6 w-64 max-w-full motion-reduce:animate-none" />
          <Skeleton className="mt-2 h-4 w-80 max-w-full motion-reduce:animate-none" />
          <Skeleton className="mt-8 h-56 rounded-lg motion-reduce:animate-none sm:h-72" />
        </div>

        <Skeleton className="mt-6 h-40 rounded-xl motion-reduce:animate-none" />
      </div>
    </div>
  );
}
