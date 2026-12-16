'use client';

import { ChevronLeft, ChevronRight, RefreshCw } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { formatMonthYear } from '@/shared/formatters/date.formatter';

interface ScheduleToolbarProps {
  month: Date;
  loading: boolean;
  onPreviousMonth(): void;
  onNextMonth(): void;
  onToday(): void;
  onRefresh?: () => void;
}

export function ScheduleToolbar({
  month,
  loading,
  onPreviousMonth,
  onNextMonth,
  onToday,
  onRefresh,
}: ScheduleToolbarProps) {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex min-w-0 flex-wrap items-center gap-2">
        <Button
          type="button"
          variant="outline"
          size="icon"
          aria-label="Mês anterior"
          onClick={onPreviousMonth}
          className="size-11 cursor-pointer"
        >
          <ChevronLeft aria-hidden="true" className="size-4" />
        </Button>
        <Button
          type="button"
          variant="outline"
          size="icon"
          aria-label="Próximo mês"
          onClick={onNextMonth}
          className="size-11 cursor-pointer"
        >
          <ChevronRight aria-hidden="true" className="size-4" />
        </Button>
        <h2 aria-live="polite" className="ml-1 min-w-0 font-heading text-lg font-semibold capitalize sm:text-xl">
          {formatMonthYear(month)}
        </h2>
      </div>

      <div className="flex gap-2">
        <Button type="button" variant="outline" onClick={onToday} className="min-h-11 cursor-pointer px-4">
          Hoje
        </Button>
        {onRefresh && (
          <Button
            type="button"
            variant="outline"
            size="icon"
            disabled={loading}
            aria-label="Atualizar agenda"
            onClick={onRefresh}
            className="size-11 cursor-pointer"
          >
            <RefreshCw aria-hidden="true" className={loading ? 'size-4 motion-safe:animate-spin' : 'size-4'} />
          </Button>
        )}
      </div>
    </div>
  );
}
