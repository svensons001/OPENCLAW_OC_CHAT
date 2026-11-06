import test from 'node:test';
import assert from 'node:assert/strict';
import { ENVELOPE_VERSION, assertEncryptedPayload, validateOpaqueEnvelope } from '../src/protocol.js';

test('accepts a bounded opaque envelope', () => {
  const envelope = validateOpaqueEnvelope({ version: ENVELOPE_VERSION, id: 'm1', sender: 'pixel', recipient: 'openclaw', payload: 'YWJjZA==', signature: 'c2ln', createdAt: Date.now(), expiresAt: Date.now() + 1000 });
  assert.equal(envelope.payload, 'YWJjZA==');
});

test('rejects expired envelopes and non-opaque payloads', () => {
  assert.throws(() => validateOpaqueEnvelope({ version: ENVELOPE_VERSION, id: 'm1', sender: 'a', recipient: 'b', payload: 'YWJjZA==', signature: 'c2ln', createdAt: Date.now() - 2000, expiresAt: Date.now() - 1 }), /invalid_expiry/);
  assert.throws(() => validateOpaqueEnvelope({ version: 99, id: 'm1', sender: 'a', recipient: 'b', payload: 'YWJjZA==', signature: 'c2ln', createdAt: Date.now(), expiresAt: Date.now() + 1000 }), /unsupported_envelope_version/);
  assert.throws(() => assertEncryptedPayload('plain text'), /base64url/);
});

test('never accepts an empty encrypted payload', () => {
  assert.throws(() => assertEncryptedPayload(''), /encrypted_payload_required/);
});
