import { API_TIMEOUT_MS } from '@/config/api.config';

import { ApiTransportError, classifyTransportFailure } from './requestError';

/**
 * Normalize transport failures without consuming the response, retrying
 * requests or changing HTTP status handling in feature services.
 */
export async function apiFetch(
  url: URL,
  init: RequestInit = {},
  readOnly = ['GET', 'HEAD', 'OPTIONS'].includes((init.method ?? 'GET').toUpperCase()),
): Promise<Response> {
  const signal = init.signal ?? AbortSignal.timeout(API_TIMEOUT_MS);

  try {
    return await fetch(url, { ...init, signal });
  } catch (cause: unknown) {
    const online = typeof navigator === 'undefined' ? undefined : navigator.onLine;
    const kind = classifyTransportFailure(signal.aborted ? signal.reason : cause, online);

    throw new ApiTransportError(kind, !readOnly, cause);
  }
}
