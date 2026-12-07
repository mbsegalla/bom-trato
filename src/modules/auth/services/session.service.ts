import { getApiConfig } from '@/config/api.config';
import { apiFetch } from '@/shared/http/apiFetch';
import { ApiTransportError, getHttpFailureMessage } from '@/shared/http/requestError';

import { readRetryAfterSeconds } from '../helpers/requestCooldown';
import {
  authSessionsResponseSchema,
  currentUserResponseSchema,
  emailVerificationTokenSchema,
  sessionResponseSchema,
} from '../schemas/auth.schema';
import type { AuthSession, AuthUser, GoogleRegistrationLegalAcceptance, SessionResponse } from '../types/auth.types';
import { CsrfRequestError, requestCsrfToken } from './csrf.service';

type Session = SessionResponse & {
  expiresAt: number;
};

export type VerificationOutcome =
  | {
      kind: 'confirmed';
    }
  | {
      kind: 'recovered';
      email: string;
    };

type SessionOperation = 'login' | 'google' | 'refresh' | 'verify';

let session: Session | null = null;

let refreshFlight: Promise<Session> | null = null;

let refreshBlockedUntil = 0;

let currentUserFlight: Promise<AuthUser> | null = null;

let sessionsFlight: Promise<AuthSession[]> | null = null;

let mutationQueue: Promise<unknown> = Promise.resolve();

let verification: {
  token: string;
  promise: Promise<VerificationOutcome>;
} | null = null;

export class SessionError extends Error {
  constructor(
    message: string,
    readonly status = 0,
    readonly uncertain = false,
    readonly code?: string,
    readonly retryAfterSeconds?: number,
  ) {
    super(message);

    this.name = 'SessionError';
  }
}

async function readErrorCode(response: Response): Promise<string | undefined> {
  const payload: unknown = await response.json().catch(() => null);

  if (typeof payload !== 'object' || payload === null || !('error' in payload)) {
    return undefined;
  }

  const error = Reflect.get(payload, 'error');

  if (typeof error !== 'object' || error === null || !('code' in error)) {
    return undefined;
  }

  const code = Reflect.get(error, 'code');

  return typeof code === 'string' ? code : undefined;
}

function serialized<T>(operation: () => Promise<T>): Promise<T> {
  const pending = mutationQueue.then(operation, operation);

  mutationQueue = pending.catch(() => undefined);

  return pending;
}

function rateLimitError(response: Response | null): SessionError {
  const seconds = response ? readRetryAfterSeconds(response) : 60;

  return new SessionError(
    `Muitas tentativas. Aguarde ${seconds}s antes de tentar novamente.`,
    429,
    false,
    undefined,
    seconds,
  );
}

function sessionErrorMessage(status: number, operation: SessionOperation, code?: string): string {
  if (code === 'GOOGLE_ACCOUNT_LINK_REQUIRED') {
    return 'Sua conta já existe no Bom Trato.';
  }

  if (code === 'GOOGLE_EMAIL_MISMATCH') {
    return 'Use a conta Google com o mesmo e-mail da sua conta Bom Trato.';
  }

  if (code === 'GOOGLE_IDENTITY_IN_USE' || code === 'GOOGLE_PROVIDER_ALREADY_LINKED') {
    return 'Esta conta Google já está vinculada.';
  }

  if (code === 'TERMS_ACCEPTANCE_REQUIRED') {
    return 'Para criar sua conta com Google, acesse Criar conta e aceite os Termos de Uso.';
  }

  if (code === 'LEGAL_DOCUMENT_VERSION_OUTDATED') {
    return 'Os Termos de Uso foram atualizados. Recarregue a página e tente novamente.';
  }

  if (status === 429) {
    return 'Muitas tentativas. Aguarde antes de tentar novamente.';
  }

  if (operation === 'google') {
    if (status === 401 || status === 403) {
      return 'Não foi possível validar sua conta Google.';
    }

    return 'Não foi possível entrar com Google. Tente novamente.';
  }

  if (operation === 'login') {
    if (status === 401) {
      return 'E-mail ou senha inválidos.';
    }

    if (status === 403) {
      return 'Confirme seu e-mail antes de entrar.';
    }

    return 'Não foi possível entrar. Tente novamente.';
  }

  if (operation === 'verify') {
    if (status === 400 || status === 401 || status === 410) {
      return 'O link é inválido, expirou ou já foi utilizado.';
    }

    return 'Não foi possível confirmar seu e-mail. Tente novamente.';
  }

  if (status === 401) {
    return 'Sua sessão expirou. Entre novamente.';
  }

  return 'Não foi possível restaurar sua sessão.';
}

async function requestSession(path: string, operation: SessionOperation, body?: object): Promise<Session> {
  const { baseUrl, timeoutMs } = getApiConfig();

  let csrfToken: string;

  try {
    csrfToken = await requestCsrfToken();
  } catch (error: unknown) {
    if (error instanceof CsrfRequestError) {
      if (error.status === 429) {
        throw rateLimitError(error.response);
      }

      throw new SessionError(
        error.cause instanceof ApiTransportError
          ? error.cause.message
          : getHttpFailureMessage(error.status, 'Não foi possível iniciar a autenticação. Tente novamente.'),
        error.status,
      );
    }

    throw error;
  }

  let response: Response;

  try {
    response = await apiFetch(new URL(path, baseUrl), {
      method: 'POST',
      credentials: 'include',
      cache: 'no-store',
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/json',
        'X-CSRF-Token': csrfToken,
      },
      body: body === undefined ? undefined : JSON.stringify(body),
      signal: AbortSignal.timeout(timeoutMs),
    });
  } catch {
    throw new SessionError('Não conseguimos confirmar o resultado da solicitação.', 0, true);
  }

  if (!response.ok) {
    if (response.status === 429) {
      throw rateLimitError(response);
    }

    const code = await readErrorCode(response);

    throw new SessionError(
      sessionErrorMessage(response.status, operation, code),
      response.status,
      response.status >= 500,
      code,
    );
  }

  const payload: unknown = await response.json().catch(() => null);

  const parsed = sessionResponseSchema.safeParse(payload);

  if (!parsed.success) {
    throw new SessionError('Não conseguimos ler a sessão retornada.', 0, true);
  }

  refreshBlockedUntil = 0;
  session = {
    ...parsed.data,
    expiresAt: Date.now() + parsed.data.expiresIn * 1000,
  };

  return session;
}

export function login(email: string, password: string): Promise<void> {
  return serialized(async () => {
    await requestSession('/api/auth/login', 'login', {
      email,
      password,
    });
  });
}

export function loginWithGoogle(
  credential: string,
  selectedPlanPriceId?: string | null,
  legalAcceptance?: GoogleRegistrationLegalAcceptance,
): Promise<void> {
  return serialized(async () => {
    await requestSession('/api/auth/google', 'google', {
      credential,
      selectedPlanPriceId: selectedPlanPriceId ?? null,
      termsVersion: legalAcceptance?.termsVersion,
      privacyNoticeVersion: legalAcceptance?.privacyNoticeVersion,
    });
  });
}

export function restoreSession(): Promise<Session> {
  if (refreshFlight) {
    return refreshFlight;
  }

  refreshFlight = serialized(() => {
    const remaining = Math.ceil((refreshBlockedUntil - Date.now()) / 1000);

    if (remaining > 0) {
      throw new SessionError(
        `Muitas tentativas. Aguarde ${remaining}s antes de tentar novamente.`,
        429,
        false,
        undefined,
        remaining,
      );
    }

    return requestSession('/api/auth/refresh', 'refresh');
  })
    .catch((error: unknown) => {
      if (error instanceof SessionError && error.status === 429) {
        if (refreshBlockedUntil <= Date.now()) {
          refreshBlockedUntil = Date.now() + (error.retryAfterSeconds ?? 60) * 1000;
        }
      } else {
        session = null;
      }

      throw error;
    })
    .finally(() => {
      refreshFlight = null;
    });

  return refreshFlight;
}

export async function authenticatedFetch(path: string, init: RequestInit = {}): Promise<Response> {
  const { baseUrl, timeoutMs } = getApiConfig();

  const current = session && session.expiresAt > Date.now() + 15_000 ? session : await restoreSession();

  const send = (value: Session) => {
    const headers = new Headers(init.headers);

    headers.set('Authorization', `Bearer ${value.accessToken}`);
    headers.set('X-CSRF-Token', value.csrfToken);

    return apiFetch(new URL(path, baseUrl), {
      ...init,
      headers,
      credentials: 'include',
      cache: 'no-store',
      signal: AbortSignal.timeout(timeoutMs),
    });
  };

  const response = await send(current);

  if (response.status !== 401) {
    return response;
  }

  const renewed = session && session.accessToken !== current.accessToken ? session : await restoreSession();

  return send(renewed);
}

async function requestCurrentUser(): Promise<AuthUser> {
  const response = await authenticatedFetch('/api/auth/me');

  if (!response.ok) {
    if (response.status === 429) {
      throw rateLimitError(response);
    }

    throw new SessionError('Não foi possível carregar sua conta.', response.status);
  }

  const payload: unknown = await response.json();

  const parsed = currentUserResponseSchema.safeParse(payload);

  if (!parsed.success) {
    throw new SessionError('Não foi possível ler sua conta.');
  }

  return parsed.data;
}

export function getCurrentUser(): Promise<AuthUser> {
  if (currentUserFlight) {
    return currentUserFlight;
  }

  const request = requestCurrentUser();

  currentUserFlight = request;

  const cleanup = () => {
    if (currentUserFlight === request) {
      currentUserFlight = null;
    }
  };

  void request.then(cleanup, cleanup);

  return request;
}

async function requestSessions(): Promise<AuthSession[]> {
  const response = await authenticatedFetch('/api/auth/sessions');

  if (!response.ok) {
    if (response.status === 429) {
      throw rateLimitError(response);
    }

    throw new SessionError('Não foi possível carregar suas sessões.', response.status);
  }

  const payload: unknown = await response.json();

  const parsed = authSessionsResponseSchema.safeParse(payload);

  if (!parsed.success) {
    throw new SessionError('Não foi possível interpretar suas sessões.');
  }

  return parsed.data;
}

export function listSessions(): Promise<AuthSession[]> {
  if (sessionsFlight) {
    return sessionsFlight;
  }

  const request = requestSessions();

  sessionsFlight = request;

  const cleanup = () => {
    if (sessionsFlight === request) {
      sessionsFlight = null;
    }
  };

  void request.then(cleanup, cleanup);

  return request;
}

function clearLocalSession(): void {
  refreshBlockedUntil = 0;
  session = null;
  refreshFlight = null;
  currentUserFlight = null;
  sessionsFlight = null;
}

export async function revokeSession(sessionId: string, current: boolean): Promise<void> {
  const response = await authenticatedFetch(`/api/auth/sessions/${encodeURIComponent(sessionId)}`, {
    method: 'DELETE',
  });

  if (!response.ok && response.status !== 401) {
    if (response.status === 429) {
      throw rateLimitError(response);
    }

    throw new SessionError('Não foi possível encerrar esta sessão.', response.status);
  }

  sessionsFlight = null;

  if (current) {
    clearLocalSession();
  }
}

export async function logoutAll(): Promise<void> {
  const response = await authenticatedFetch('/api/auth/logout-all', {
    method: 'POST',
  });

  if (!response.ok && response.status !== 401) {
    if (response.status === 429) {
      throw rateLimitError(response);
    }

    throw new SessionError('Não foi possível encerrar todas as sessões.', response.status);
  }

  clearLocalSession();
}

export async function logout(): Promise<void> {
  const response = await authenticatedFetch('/api/auth/logout', {
    method: 'POST',
  });

  if (!response.ok && response.status !== 401) {
    if (response.status === 429) {
      throw rateLimitError(response);
    }

    throw new SessionError('Não foi possível encerrar sua sessão.', response.status);
  }

  clearLocalSession();
}

async function confirm(token: string): Promise<VerificationOutcome> {
  try {
    await serialized(() => requestSession('/api/auth/verify-email', 'verify', { token }));

    return {
      kind: 'confirmed',
    };
  } catch (error: unknown) {
    if (!(error instanceof SessionError) || !error.uncertain) {
      throw error;
    }

    try {
      await restoreSession();

      const user = await getCurrentUser();

      if (!user.emailVerified) {
        throw error;
      }

      return {
        kind: 'recovered',
        email: user.email,
      };
    } catch {
      throw error;
    }
  }
}

export function verifyEmailOnce(token: string, retry = false): Promise<VerificationOutcome> {
  if (!emailVerificationTokenSchema.safeParse(token).success) {
    return Promise.reject(new SessionError('O link de confirmação é inválido.'));
  }

  if (!retry && verification?.token === token) {
    return verification.promise;
  }

  const promise = confirm(token);

  verification = {
    token,
    promise,
  };

  return promise;
}
