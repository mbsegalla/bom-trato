import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import {
  ApiTransportError,
  classifyTransportFailure,
  getHttpFailureMessage,
  getRequestErrorMessage,
  getRequestErrorTitle,
  requestMessages,
} from './requestError';

describe('request error presentation', () => {
  it('distinguishes connection, offline, timeout and cancellation without trusting technical text', () => {
    const network = new TypeError('Failed to fetch');
    assert.equal(classifyTransportFailure(network, true), 'connection');
    assert.equal(classifyTransportFailure(network, undefined), 'connection');
    assert.equal(classifyTransportFailure(network, false), 'offline');
    assert.equal(classifyTransportFailure(new DOMException('timed out', 'TimeoutError'), true), 'timeout');
    assert.equal(classifyTransportFailure(new DOMException('aborted', 'AbortError'), true), 'canceled');

    for (const kind of ['connection', 'offline', 'timeout', 'canceled'] as const) {
      const error = new ApiTransportError(kind, false, network);
      assert.equal(getRequestErrorMessage(error), requestMessages[kind]);
      assert.equal(error.cause, network);
      assert.equal(error.uncertain, false);
    }
  });

  it('preserves uncertainty for interrupted writes without exposing the original error', () => {
    const cause = new TypeError('Failed to fetch https://fixture.invalid/private');
    const error = new ApiTransportError('connection', true, cause);

    assert.equal(error.uncertain, true);
    assert.match(error.message, /confira o resultado antes de tentar novamente/);
    assert.doesNotMatch(error.message, /fixture|Failed to fetch/);
  });

  it('maps gateway errors and sanitizes raw browser and JSON errors while preserving domain messages', () => {
    assert.equal(getHttpFailureMessage(502), requestMessages.unavailable);
    assert.equal(getHttpFailureMessage(503), requestMessages.unavailable);
    assert.equal(getHttpFailureMessage(504), requestMessages.timeout);
    assert.equal(getHttpFailureMessage(500), requestMessages.unexpected);
    assert.equal(getHttpFailureMessage(403, 'Você não tem permissão.'), 'Você não tem permissão.');
    assert.equal(getRequestErrorMessage(new Error('Failed to fetch')), requestMessages.connection);
    assert.equal(getRequestErrorMessage(new TypeError('Load failed')), requestMessages.connection);
    assert.equal(getRequestErrorMessage(new SyntaxError('Unexpected token in JSON')), requestMessages.unexpected);
    assert.equal(
      getRequestErrorMessage(new Error('Seu plano não inclui este recurso.')),
      'Seu plano não inclui este recurso.',
    );
    assert.equal(getRequestErrorMessage(null, 'Não foi possível carregar.'), 'Não foi possível carregar.');
    assert.equal(getRequestErrorTitle(requestMessages.unavailable), 'Indisponibilidade temporária');
  });
});
