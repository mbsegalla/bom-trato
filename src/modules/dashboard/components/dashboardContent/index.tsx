'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';

import { Button } from '@/components/ui/button';
import { useApp } from '@/modules/app/components/appProvider';
import { SessionError } from '@/modules/auth/services/session.service';
import { DashboardSkeleton } from '@/modules/dashboard/components/dashboardSkeleton';
import { getDashboard } from '@/modules/dashboard/services/dashboard.service';
import type { DashboardData } from '@/modules/dashboard/types/dashboard.types';

import { ActionCenterCard } from './components/actionCenterCard';
import { DashboardHeader } from './components/dashboardHeader';
import { DashboardSummaryCards } from './components/dashboardSummaryCards';
import { FinancialTrendChart } from './components/financialTrendChart';
import { GettingStartedCard } from './components/gettingStartedCard';
import { OperationalSummary } from './components/operationalSummary';
import { UpcomingScheduleCard } from './components/upcomingScheduleCard';

interface DashboardState {
  organizationId: string;
  data: DashboardData;
}

interface DashboardErrorState {
  organizationId: string;
  message: string;
}

export function DashboardContent() {
  const router = useRouter();

  const { activeOrganization } = useApp();

  const [dashboardState, setDashboardState] = useState<DashboardState | null>(null);
  const [dashboardError, setDashboardError] = useState<DashboardErrorState | null>(null);
  const [refreshVersion, setRefreshVersion] = useState(0);

  useEffect(() => {
    let active = true;

    void getDashboard(activeOrganization.id)
      .then((result) => {
        if (!active) return;
        setDashboardError(null);
        setDashboardState({ organizationId: activeOrganization.id, data: result });
      })
      .catch((cause: unknown) => {
        if (!active) return;

        if (cause instanceof SessionError && cause.status === 401) {
          router.replace('/login');
          return;
        }

        setDashboardError({
          organizationId: activeOrganization.id,
          message: cause instanceof Error ? cause.message : 'Não foi possível carregar sua visão geral.',
        });
      });

    return () => {
      active = false;
    };
  }, [activeOrganization.id, refreshVersion, router]);

  const data = dashboardState?.organizationId === activeOrganization.id ? dashboardState.data : null;
  const error = dashboardError?.organizationId === activeOrganization.id ? dashboardError.message : null;

  function retry(): void {
    setDashboardError(null);
    setDashboardState(null);
    setRefreshVersion((version) => version + 1);
  }

  if (error) {
    return (
      <div className="rounded-3xl border border-border bg-card p-8">
        <h1 className="font-heading text-2xl font-semibold tracking-tight">Não conseguimos carregar sua visão geral</h1>

        <p role="alert" className="mt-3 text-sm leading-relaxed text-destructive">
          {error}
        </p>

        <Button
          type="button"
          onClick={retry}
          className="mt-6 min-h-11 cursor-pointer rounded-xl"
        >
          Tentar novamente
        </Button>
      </div>
    );
  }

  if (!data) return <DashboardSkeleton />;

  return (
    <div className="mx-auto max-w-7xl">
      <DashboardHeader />

      <GettingStartedCard key={activeOrganization.id} organizationId={activeOrganization.id} />

      <DashboardSummaryCards data={data} />

      <div className="mt-6 grid gap-5 xl:grid-cols-[1fr_1.15fr]">
        <ActionCenterCard data={data} />
        <UpcomingScheduleCard items={data.upcoming.items} />
      </div>

      <FinancialTrendChart trend={data.financialTrend} />

      <OperationalSummary data={data} />
    </div>
  );
}
