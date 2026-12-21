'use client';

import { CheckoutElementsProvider } from '@stripe/react-stripe-js/checkout';
import { loadStripe } from '@stripe/stripe-js';
import { ArrowLeft, LoaderCircle, RotateCcw } from 'lucide-react';
import { useEffect, useState } from 'react';

import { Button } from '@/components/ui/button';
import { getStripeConfig } from '@/config/stripe.config';
import { requiresCheckoutConfirmation, startCheckout } from '@/modules/billing/services/checkout.service';
import type { SelectedPlan } from '@/modules/plans/helpers/plan.helper';
import { findSelectedPlan } from '@/modules/plans/helpers/plan.helper';
import { listPlans } from '@/modules/plans/services/plan.service';

import type { OnboardingState } from '../../types/onboarding.types';
import { OnboardingPlanSelection } from '../onboardingPlanSelection';
import { PaymentConfirmation } from '../paymentConfirmation';
import { PaymentForm } from './components/paymentForm';
import { PlanSummary } from './components/planSummary';

interface OnboardingPaymentProps {
  organizationId: string;
  planPriceId: string;
  onStateChange(state: OnboardingState): void;
  showHeading?: boolean;
}

interface CheckoutLoaderProps {
  organizationId: string;
  planPriceId: string;
  onChangePlan(): void;
  onRetry(): void;
  onStateChange(state: OnboardingState): void;
  showHeading: boolean;
}

const stripePromise = loadStripe(getStripeConfig().publishableKey);

export function OnboardingPayment({
  organizationId,
  planPriceId,
  onStateChange,
  showHeading = false,
}: OnboardingPaymentProps) {
  const [retryKey, setRetryKey] = useState(0);
  const [changingPlan, setChangingPlan] = useState(false);

  if (changingPlan) {
    return (
      <div className="space-y-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <h2 className="font-heading text-xl font-semibold tracking-tight">Escolha outro plano</h2>

            <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
              Escolha a nova opção. O checkout atual será atualizado automaticamente.
            </p>
          </div>

          <Button
            type="button"
            variant="outline"
            onClick={() => setChangingPlan(false)}
            className="cursor-pointer self-start"
          >
            <ArrowLeft aria-hidden="true" className="size-4" />
            Voltar ao pagamento
          </Button>
        </div>

        <OnboardingPlanSelection
          organizationId={organizationId}
          selectedPlanPriceId={planPriceId}
          onSelected={(state) => {
            setChangingPlan(false);
            onStateChange(state);
          }}
        />
      </div>
    );
  }

  return (
    <CheckoutLoader
      key={`${organizationId}:${planPriceId}:${retryKey}`}
      organizationId={organizationId}
      planPriceId={planPriceId}
      onStateChange={onStateChange}
      showHeading={showHeading}
      onChangePlan={() => setChangingPlan(true)}
      onRetry={() => {
        setRetryKey((value) => value + 1);
      }}
    />
  );
}

function CheckoutLoader({
  organizationId,
  planPriceId,
  onChangePlan,
  onRetry,
  onStateChange,
  showHeading,
}: CheckoutLoaderProps) {
  const [clientSecret, setClientSecret] = useState<string | null>(null);
  const [selectedPlan, setSelectedPlan] = useState<SelectedPlan | null>(null);
  const [planLoading, setPlanLoading] = useState(true);
  const [checkoutError, setCheckoutError] = useState<string | null>(null);
  const [confirmationRequired, setConfirmationRequired] = useState(false);
  const [planError, setPlanError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    void startCheckout(organizationId, planPriceId)
      .then((result) => {
        if (!active) {
          return;
        }

        setClientSecret(result.clientSecret);
      })
      .catch((cause: unknown) => {
        if (!active) {
          return;
        }

        if (requiresCheckoutConfirmation(cause)) {
          setConfirmationRequired(true);

          return;
        }

        setCheckoutError(cause instanceof Error ? cause.message : 'Não foi possível iniciar o pagamento.');
      });

    return () => {
      active = false;
    };
  }, [organizationId, planPriceId]);

  useEffect(() => {
    let active = true;

    void listPlans()
      .then((result) => {
        if (!active) {
          return;
        }

        if (!result.success) {
          setPlanError(result.message);
          return;
        }

        const found = findSelectedPlan(result.plans, planPriceId);

        if (!found) {
          setPlanError('Não foi possível identificar os detalhes do plano selecionado.');

          return;
        }

        setSelectedPlan(found);
      })
      .catch(() => {
        if (!active) {
          return;
        }

        setPlanError('Não foi possível carregar os detalhes do plano.');
      })
      .finally(() => {
        if (active) {
          setPlanLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, [planPriceId]);

  if (confirmationRequired) {
    return <PaymentConfirmation organizationId={organizationId} onStateChange={onStateChange} />;
  }

  return (
    <div className="space-y-6">
      {showHeading && (
        <div>
          <h1 className="font-heading text-3xl font-semibold tracking-tight">Revise seu plano e conclua a assinatura</h1>

          <p className="mt-3 leading-relaxed text-muted-foreground">
            Confira a opção escolhida e finalize o pagamento para liberar sua conta.
          </p>
        </div>
      )}

      <PlanSummary selectedPlan={selectedPlan} loading={planLoading} error={planError} onChangePlan={onChangePlan} />

      {checkoutError ? (
        <div className="space-y-4">
          <p
            role="alert"
            className="rounded-xl border border-destructive/30 bg-destructive/5 p-4 text-sm leading-relaxed text-destructive"
          >
            {checkoutError}
          </p>

          <Button
            type="button"
            variant="outline"
            onClick={onRetry}
            className="min-h-12 w-full cursor-pointer rounded-xl"
          >
            <RotateCcw className="size-4" />
            Tentar novamente
          </Button>
        </div>
      ) : !clientSecret ? (
        <div
          aria-busy="true"
          className="flex min-h-40 flex-col items-center justify-center rounded-2xl border border-border"
        >
          <LoaderCircle className="size-6 animate-spin text-primary" />

          <p className="mt-3 text-sm text-muted-foreground">Preparando pagamento...</p>
        </div>
      ) : (
        <CheckoutElementsProvider
          stripe={stripePromise}
          options={{
            clientSecret,
            elementsOptions: {
              appearance: {
                theme: 'stripe',
                variables: {
                  colorPrimary: '#205c49',
                  borderRadius: '10px',
                  fontFamily: 'Montserrat, Arial, sans-serif',
                },
              },
            },
          }}
        >
          <PaymentForm onConfirmation={() => setConfirmationRequired(true)} />
        </CheckoutElementsProvider>
      )}
    </div>
  );
}
