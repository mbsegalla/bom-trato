import { ListStatusFilter } from '@/components/listStatusFilter';
import { quoteStatusOptions } from '@/modules/quotes/constants/quote.constants';
import type { QuoteListStatus } from '@/modules/quotes/types/quote.types';

interface QuotesFiltersProps {
  status: QuoteListStatus;
  onChange: (status: QuoteListStatus) => void;
}

export function QuotesFilters({ status, onChange }: QuotesFiltersProps) {
  return (
    <ListStatusFilter
      label="Status dos orçamentos"
      options={quoteStatusOptions}
      value={status}
      onChange={onChange}
      className="border-y border-border py-3"
    />
  );
}
