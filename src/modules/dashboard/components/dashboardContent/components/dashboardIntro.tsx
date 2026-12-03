'use client';

import { useEffect, useState } from 'react';

import { SessionError } from '@/modules/auth/services/session.service';
import { listQuotes } from '@/modules/quotes/services/quote.service';

import { DashboardHeader } from './dashboardHeader';
import { GettingStartedCard } from './gettingStartedCard';

export function DashboardIntro({ organizationId }: { organizationId: string }) {
  const [hasQuotes, setHasQuotes] = useState<boolean | null>(null);

  useEffect(() => {
    let active = true;

    void listQuotes(organizationId, { page: 1, limit: 1, status: 'ALL' })
      .then((result) => {
        if (active) setHasQuotes(result.items.length > 0);
      })
      .catch((cause: unknown) => {
        if (!active) return;

        // O guia não deve bloquear o dashboard em caso de falha na consulta.
        if (!(cause instanceof SessionError)) setHasQuotes(null);
      });

    return () => {
      active = false;
    };
  }, [organizationId]);

  return (
    <>
      <DashboardHeader showCreate={hasQuotes !== false} />

      {hasQuotes === false && <GettingStartedCard />}
    </>
  );
}
