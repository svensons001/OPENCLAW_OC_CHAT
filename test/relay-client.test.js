import test from 'node:test';
import assert from 'node:assert/strict';
import { RelayClient } from '../src/relay-client.js';

test('maps opaque send, poll and acknowledgement requests', async () => {
  const calls = [];
  const fetchImpl = async (url, init) => {
    calls.push({ url, init });
    return new Response(JSON.stringify({ accepted: true }), { status: 202, headers: { 'content-type': 'application/json' } });
  };
  const client = new RelayClient({ relayUrl: 'https://relay.example.test/', relayToken: 'test-only', fetchImpl });
  await client.sendOpaque({ id: 'm1', sender: 'a', recipient: 'b', payload: 'YWJjZA==', signature: 'sig', expiresAt: Date.now() + 1000 });
  await client.poll('b', { after: 'm0', limit: 3 });
  await client.acknowledge('b', ['m1']);
  assert.equal(calls.length, 3);
  assert.equal(calls[0].url, 'https://relay.example.test/v1/envelopes');
  assert.equal(calls[1].url, 'https://relay.example.test/v1/inbox/b?limit=3&after=m0');
  assert.equal(calls[2].init.headers.authorization, 'Bearer test-only');
});
