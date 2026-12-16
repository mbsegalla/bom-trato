export const requestMessages = {
  connection:
    'Não foi possível conectar ao Bom Trato. Verifique sua conexão com a internet ou tente novamente em alguns instantes.',
  offline: 'Você está sem conexão com a internet. Restabeleça a conexão e tente novamente.',
  timeout: 'A conexão está demorando mais que o esperado. Tente novamente em alguns instantes.',
  canceled: 'A solicitação foi interrompida. Tente novamente.',
  unavailable: 'O Bom Trato está temporariamente indisponível. Tente novamente em alguns instantes.',
  unexpected: 'Ocorreu um problema inesperado. Tente novamente.',
} as const;

export type TransportFailure = 'connection' | 'offline' | 'timeout' | 'canceled';

export function classifyTransportFailure(cause: unknown, online: boolean | undefined): TransportFailure {
  if (online === false) return 'offline';

  if (cause instanceof Error) {
    if (cause.name === 'TimeoutError') return 'timeout';
    if (cause.name === 'AbortError') return 'canceled';
  }

  return 'connection';
}

export class ApiTransportError extends Error {
  constructor(
    readonly kind: TransportFailure,
    readonly uncertain: boolean,
    cause: unknown,
  ) {
    super(
      uncertain
        ? 'Não foi possível confirmar se a operação foi concluída. Verifique a conexão e confira o resultado antes de tentar novamente.'
        : requestMessages[kind],
      { cause },
    );

    this.name = 'ApiTransportError';
  }
}

export function getHttpFailureMessage(status: number, fallback: string = requestMessages.unexpected): string {
  switch (status) {
    case 502:
    case 503:
      return requestMessages.unavailable;

    case 504:
      return requestMessages.timeout;

    default:
      return fallback;
  }
}

/**
 * Preserve intentional domain messages and typed errors while preventing
 * browser transport errors and response parsing failures from reaching the UI.
 */
export function getRequestErrorMessage(cause: unknown, fallback: string = requestMessages.unexpected): string {
  if (cause instanceof ApiTransportError) return cause.message;
  if (!(cause instanceof Error)) return fallback;

  if (cause.name === 'TimeoutError') return requestMessages.timeout;
  if (cause.name === 'AbortError') return requestMessages.canceled;
  if (
    /^(failed to fetch|fetch failed|load failed|networkerror when attempting to fetch resource\.?|network request failed)$/i.test(
      cause.message.trim(),
    )
  ) {
    return requestMessages.connection;
  }

  if (cause instanceof TypeError || cause instanceof SyntaxError || cause instanceof URIError) return fallback;

  return cause.message.trim() || fallback;
}

export function getRequestErrorTitle(message: string): string {
  switch (message) {
    case requestMessages.connection:
      return 'Conexão indisponível';

    case requestMessages.offline:
      return 'Sem conexão';

    case requestMessages.timeout:
      return 'A conexão está demorando';

    case requestMessages.unavailable:
      return 'Indisponibilidade temporária';

    default:
      return 'Não foi possível carregar os dados';
  }
}
