import type { Metadata } from 'next';

import { ReviewSubmissionContent } from '@/modules/reviews/components/reviewSubmissionContent';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  referrer: 'no-referrer',
  title: 'Avaliar serviço',

  robots: {
    index: false,
    follow: false,
    noarchive: true,
  },
};

export default function ReviewPage() {
  return <ReviewSubmissionContent />;
}
