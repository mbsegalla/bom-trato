'use client';

import { CircleAlert, LoaderCircle, Mail, RefreshCcw } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';

import { Button } from '@/components/ui/button';
import { SessionError } from '@/modules/auth/services/session.service';
import { legalIdentity } from '@/modules/legal/data/legal.data';
import { storeActiveOrganizationId } from '@/modules/organizations/services/activeOrganization.storage';
import { syncBilling } from '@/modules/settings/services/billing.service';

import { getOnboardingHref } from '../helpers/trial.helper';
import { getOnboarding } from '../services/onboarding.service';
import type { OnboardingState } from '../types/onboarding.types';

const POLL_INTERVAL_MS = 3000;
const MAX_ATTEMPTS = 20;

interface PaymentConfirmationProps {
  organizationId: string;
  onStateChange?(state: OnboardingState): void;
}

function shouldAwaitConfirmation(state: OnboardingState): boolean {
  return (
    (state.step === 'APP' && state.accessSource === 'TRIAL') ||
    ['PAYMENT', 'PAYMENT_PENDING', 'PROVISIONING'].includes(state.step)
  );
}

export function PaymentConfirmation({ organizationId, onStateChange }: PaymentConfirmationProps) {
  const router = useRouter();

  const [timedOut, setTimedOut] = useState(false);
  const [retryKey, setRetryKey] = useState(0);

  const supportEmailConfigured =
    Boolean(legalIdentity.supportEmail) && !legalIdentity.supportEmail.startsWith('PREENCHER');

  useEffect(() => {
    let active = true;
    let timer: ReturnType<typeof setTimeout> | undefined;
    let attempts = 0;
    let synchronizationAttempted = false;

    function handleSessionError(cause: unknown): boolean {
      if (cause instanceof SessionError && cause.status === 401) {
        router.replace('/login');

        return true;
      }

      return false;
    }

    function schedule(): void {
      if (!active) {
        return;
      }

      attempts += 1;

      if (attempts >= MAX_ATTEMPTS) {
        setTimedOut(true);

        return;
      }

      timer = setTimeout(() => void poll(), POLL_INTERVAL_MS);
    }

    async function poll(): Promise<void> {
      try {
        const state = await getOnboarding(organizationId);

        if (!active) {
          return;
        }

        if (!shouldAwaitConfirmation(state)) {
          if (state.step === 'APP' && state.accessSource === 'SUBSCRIPTION') {
            storeActiveOrganizationId(organizationId);
            router.replace('/dashboard');

            return;
          }

          if (onStateChange) {
            onStateChange(state);
          } else {
            router.replace(getOnboardingHref(organizationId));
          }

          return;
        }

        if (!synchronizationAttempted) {
          synchronizationAttempted = true;

          try {
            await syncBilling(organizationId);
          } catch (cause: unknown) {
            if (!active || handleSessionError(cause)) {
              return;
            }
          }
        }
      } catch (cause: unknown) {
        if (!active || handleSessionError(cause)) {
          return;
        }
      }

      schedule();
    }

    void poll();

    return () => {
      active = false;

      if (timer) {
        clearTimeout(timer);
      }
    };
  }, [organizationId, onStateChange, retryKey, router]);

  if (timedOut) {
    return (
      <div className="flex flex-col items-center justify-center text-center" role="status">
        <div className="flex size-14 items-center justify-center rounded-2xl bg-warning-surface text-warning">
          <CircleAlert aria-hidden="true" className="size-7" />
        </div>

        <h1 className="mt-6 font-heading text-2xl font-semibold tracking-tight">A confirmação está demorando</h1>

        <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
          Ainda não conseguimos confirmar sua assinatura. Não faça outro pagamento. Verifique novamente para continuar.
        </p>

        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <Button
            type="button"
            onClick={() => {
              setTimedOut(false);
              setRetryKey((value) => value + 1);
            }}
            className="min-h-12 cursor-pointer rounded-xl"
          >
            <RefreshCcw aria-hidden="true" className="size-4" />
            Verificar pagamento
          </Button>

          {supportEmailConfigured && (
            <a
              href={`mailto:${legalIdentity.supportEmail}?subject=${encodeURIComponent('Ajuda com minha assinatura no Bom Trato')}`}
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-border bg-background px-4 py-2 text-sm font-medium transition-colors hover:bg-muted"
            >
              <Mail aria-hidden="true" className="size-4" />
              Falar com suporte
            </a>
          )}
        </div>
      </div>
    );
  }

  return (
    <div aria-busy="true" role="status" className="flex min-h-40 flex-col items-center justify-center text-center">
      <LoaderCircle aria-hidden="true" className="size-7 animate-spin text-primary" />

      <h1 className="mt-6 font-heading text-2xl font-semibold tracking-tight">Confirmando seu pagamento</h1>

      <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
        Estamos verificando a situação da sua assinatura com a Stripe. Não inicie outro pagamento.
      </p>

      <p className="mt-2 text-xs text-muted-foreground">Você não precisa atualizar ou sair desta página.</p>
    </div>
  );
}
