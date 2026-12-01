import { createHmac, randomUUID } from 'node:crypto';

import { apiOrigin, expect, inspectStripeEvent, test } from '../support/fullStack.fixture.mjs';

const signingSecret = 'whsec_E2EPlaceholder';
const route = apiOrigin + '/api/billing/webhooks/stripe';

function fixture(livemode = false, type = 'invoice.paid') {
  return {
    id: 'evt_e2e_' + randomUUID(),
    object: 'event',
    type,
    livemode,
    data: { object: { id: 'in_e2e_fixture', customer: 'cus_e2e_fixture' } },
  };
}

function signature(payload, timestamp = Math.floor(Date.now() / 1000), secret = signingSecret) {
  const digest = createHmac('sha256', secret).update(timestamp + '.' + payload).digest('hex');

  return 't=' + timestamp + ',v1=' + digest;
}

test('accepts only signed same-mode Stripe events and persists concurrent deliveries once', async ({ playwright }) => {
  const client = await playwright.request.newContext({ timeout: 10000 });

  async function deliver(payload, signedHeader) {
    return client.post(route, {
      headers: {
        'Content-Type': 'application/json',
        ...(signedHeader ? { 'Stripe-Signature': signedHeader } : {}),
      },
      data: payload,
    });
  }

  try {
    const rejected = fixture();
    const rejectedPayload = JSON.stringify(rejected);
    const now = Math.floor(Date.now() / 1000);

    for (const header of [
      undefined,
      signature(rejectedPayload, now, 'whsec_unrelated_fixture'),
      signature(rejectedPayload, now - 600),
      signature(rejectedPayload + ' '),
    ]) {
      const response = await deliver(rejectedPayload, header);
      expect(response.status()).toBe(400);
      expect(response.headers()['cache-control']).toContain('no-store');
    }

    expect(inspectStripeEvent(rejected.id)).toEqual({ items: [] });

    const wrongMode = fixture(true);
    const wrongPayload = JSON.stringify(wrongMode);

    expect((await deliver(wrongPayload, signature(wrongPayload))).status()).toBe(400);
    expect(inspectStripeEvent(wrongMode.id)).toEqual({ items: [] });

    const unsupported = fixture(false, 'fixture.unsupported');
    const unsupportedPayload = JSON.stringify(unsupported);

    expect((await deliver(unsupportedPayload, signature(unsupportedPayload))).status()).toBe(200);
    expect(inspectStripeEvent(unsupported.id)).toEqual({ items: [] });

    const accepted = fixture();
    const payload = JSON.stringify(accepted, null, 2);
    const signedHeader = signature(payload);
    const deliveries = await Promise.all(
      Array.from({ length: 4 }, () => deliver(payload, signedHeader)),
    );

    for (const response of deliveries) {
      expect(response.status()).toBe(200);
      expect(await response.json()).toMatchObject({ success: true, data: { received: true } });
    }

    const expected = {
      items: [
        {
          id: accepted.id,
          type: accepted.type,
          stripeCustomerId: accepted.data.object.customer,
          stripeObjectId: accepted.data.object.id,
          attempts: 0,
          processed: false,
          failed: false,
        },
      ],
    };

    expect(inspectStripeEvent(accepted.id)).toEqual(expected);
    expect((await deliver(payload, signedHeader)).status()).toBe(200);
    expect(inspectStripeEvent(accepted.id)).toEqual(expected);
  } finally {
    await client.dispose();
  }
});
