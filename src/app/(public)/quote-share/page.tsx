import type { Metadata } from 'next';

import { PublicQuoteContent } from '@/modules/quotes/components/publicQuoteContent';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  referrer: 'no-referrer',
  title: 'Orçamento',
  robots: {
    index: false,
    follow: false,
    noarchive: true,
  },
};

export default function QuoteSharePage() {
  return <PublicQuoteContent />;
}
