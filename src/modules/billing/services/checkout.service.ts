import { authenticatedFetch, SessionError } from '@/modules/auth/services/session.service';
import { billingApiErrorResponseSchema } from '@/modules/settings/schemas/billing.schema';

import { type CheckoutResponse, checkoutResponseSchema } from '../schemas/checkout.schema';

const checkoutFlights = new Map<string, Promise<CheckoutResponse>>();

export class CheckoutRequestError extends Error {
  constructor(
    message: string,
    readonly status: number,
    readonly code: string | null,
  ) {
    super(message);

    this.name = 'CheckoutRequestError';
  }
}

export function requiresCheckoutConfirmation(cause: unknown): boolean {
  if (!(cause instanceof CheckoutRequestError)) {
    return false;
  }

  return (
    cause.code === 'SUBSCRIPTION_EXISTS' ||
    cause.code === 'MULTIPLE_SUBSCRIPTIONS' ||
    cause.code === 'BILLING_RECONCILIATION_REQUIRED' ||
    (cause.status === 409 && cause.code === null)
  );
}

function getCheckoutErrorMessage(status: number, code: string | null): string {
  switch (code) {
    case 'CHECKOUT_IN_PROGRESS':
      return 'Existe um pagamento em andamento para outro plano. Selecione o plano novamente para continuar.';

    case 'CHECKOUT_EXPIRED':
      return 'A tentativa anterior não pode mais ser iniciada. Aguarde a atualização do pagamento ou escolha outro plano.';

    case 'PLAN_UNAVAILABLE':
      return 'O plano escolhido não está mais disponível. Escolha outro plano.';

    case 'PRICE_MISMATCH':
      return 'O preço do plano mudou. Escolha o plano novamente para continuar.';

    case 'SUBSCRIPTION_EXISTS':
      return 'Encontramos uma assinatura vinculada ao seu negócio. Verifique o pagamento antes de continuar.';

    case 'MULTIPLE_SUBSCRIPTIONS':
    case 'BILLING_RECONCILIATION_REQUIRED':
      return 'Precisamos verificar sua assinatura antes de iniciar outro pagamento.';
  }

  switch (status) {
    case 400:
      return 'Os dados do pagamento são inválidos.';

    case 403:
      return 'Você não tem permissão para iniciar este pagamento.';

    case 404:
      return 'Não foi possível encontrar o negócio para iniciar o pagamento.';

    case 409:
      return 'Já existe uma operação de pagamento em andamento ou a assinatura não permite um novo pagamento.';

    case 429:
      return 'Muitas tentativas em pouco tempo. Aguarde antes de tentar novamente.';

    case 503:
      return 'O pagamento está sendo preparado. Tente novamente em instantes.';

    default:
      return 'Não foi possível iniciar o pagamento. Tente novamente.';
  }
}

async function requestCheckout(organizationId: string, planPriceId: string): Promise<CheckoutResponse> {
  const response = await authenticatedFetch(
    `/api/organizations/${encodeURIComponent(organizationId)}/billing/checkout`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        planPriceId,
      }),
    },
  );

  if (response.status === 401) {
    throw new SessionError('Sua sessão expirou. Entre novamente para continuar.', 401);
  }

  if (!response.ok) {
    const payload: unknown = await response.json().catch(() => null);
    const parsed = billingApiErrorResponseSchema.safeParse(payload);
    const code = parsed.success ? parsed.data.error.code : null;

    throw new CheckoutRequestError(getCheckoutErrorMessage(response.status, code), response.status, code);
  }

  const payload: unknown = await response.json();

  const parsed = checkoutResponseSchema.safeParse(payload);

  if (!parsed.success) {
    throw new Error('Não foi possível interpretar os dados do pagamento.');
  }

  return parsed.data;
}

export function startCheckout(organizationId: string, planPriceId: string): Promise<CheckoutResponse> {
  const key = `${organizationId}:${planPriceId}`;

  const existingFlight = checkoutFlights.get(key);

  if (existingFlight) {
    return existingFlight;
  }

  const request = requestCheckout(organizationId, planPriceId);

  checkoutFlights.set(key, request);

  const cleanup = () => {
    if (checkoutFlights.get(key) === request) {
      checkoutFlights.delete(key);
    }
  };

  void request.then(cleanup, cleanup);

  return request;
}
