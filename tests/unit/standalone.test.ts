import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { parseEnv } from 'node:util';
import type { Flint } from '@flintpay/sdk';
import { readConfig } from '../../src/server/config.ts';
import { createAuth } from '../../src/server/flint/auth.ts';
import { preflight } from '../../src/server/flint/preflight.ts';

const template = parseEnv(readFileSync(new URL('../../.env.example', import.meta.url), 'utf8'));

test('the standalone template needs a sandbox key and leaves the account portal disconnected', () => {
  assert.equal(template.FLINT_API_KEY, '');
  assert.equal(template.FLINT_SANDBOX_ID, '');
  assert.equal(template.FLINT_WEBHOOK_SECRET, '');
  assert.throws(() => readConfig(template), /a sandbox test key is required/);
  const config = readConfig({ ...template, FLINT_API_KEY: 'flint_test_fixture' });
  assert.equal(config.accountOrigin, undefined);
  assert.equal(config.appOrigin, 'http://localhost:4300');
  assert.equal(config.apiBaseUrl, 'https://api.withflintpay.com');
  assert.equal(config.giftChallengeOrigin, 'https://checkout.withflintpay.com');
});

test('startup accepts the selected sandbox and rejects live or unidentified responses', async () => {
  const config = readConfig({ ...template, FLINT_API_KEY: 'flint_test_fixture', FLINT_SANDBOX_ID: 'sandbox_a' });
  const auth = createAuth(config.apiKey);
  function start(mode: string, sandbox?: string) {
    const headers = new Headers({ 'flint-mode': mode });
    if (sandbox) headers.set('flint-sandbox-id', sandbox);
    const data = { readiness: { capabilities: [{ capability: 'accept_card_payments', status: 'ready' }] } };
    const client = { merchant: { get: () => ({ withResponse: async () => ({ data, response: { headers } }) }) } } as unknown as Flint;
    return preflight(client, auth, config);
  }
  assert.deepEqual(await start('test', 'sandbox_a'), { sandboxId: 'sandbox_a', cards: 'ready' });
  await assert.rejects(start('live', 'sandbox_a'), /Live API responses are refused/);
  await assert.rejects(start('test', 'sandbox_b'), /Sandbox identity guard failed/);
  await assert.rejects(start('test'), /Sandbox identity guard failed/);
});
