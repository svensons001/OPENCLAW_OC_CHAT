const MAX_ID = 128;
const MAX_SIGNATURE = 4096;
const MAX_PAYLOAD = 64 * 1024;
export const ENVELOPE_VERSION = 1;
export const MAX_CLOCK_SKEW_MS = 5 * 60 * 1000;

export function validateOpaqueEnvelope(input, now = Date.now(), maxTtlMs = 7 * 24 * 60 * 60 * 1000) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) throw new Error('invalid_envelope');
  if (input.version !== ENVELOPE_VERSION) throw new Error('unsupported_envelope_version');
  for (const field of ['id', 'sender', 'recipient', 'payload', 'signature']) {
    if (typeof input[field] !== 'string' || input[field].length === 0) throw new Error(`invalid_${field}`);
  }
  if (input.id.length > MAX_ID || input.sender.length > 256 || input.recipient.length > 256 || input.signature.length > MAX_SIGNATURE) throw new Error('field_too_large');
  if (!/^[A-Za-z0-9+/=_-]+$/.test(input.payload) || Buffer.byteLength(input.payload, 'utf8') > MAX_PAYLOAD * 2) throw new Error('invalid_payload');
  if (!/^[A-Za-z0-9+/=_-]+$/.test(input.signature)) throw new Error('invalid_signature');
  const createdAt = Number(input.createdAt);
  const expiresAt = Number(input.expiresAt);
  if (!Number.isSafeInteger(createdAt) || createdAt > now + MAX_CLOCK_SKEW_MS || createdAt < now - maxTtlMs) throw new Error('invalid_created_at');
  if (!Number.isSafeInteger(expiresAt) || expiresAt <= now || expiresAt <= createdAt || expiresAt > now + maxTtlMs) throw new Error('invalid_expiry');
  return Object.freeze({
    version: ENVELOPE_VERSION,
    id: input.id,
    sender: input.sender,
    recipient: input.recipient,
    payload: input.payload,
    signature: input.signature,
    createdAt,
    expiresAt,
  });
}

export function assertEncryptedPayload(payload) {
  if (typeof payload !== 'string' || payload.length === 0) throw new Error('encrypted_payload_required');
  if (!/^[A-Za-z0-9+/=_-]+$/.test(payload)) throw new Error('encrypted_payload_must_be_base64url');
  return payload;
}
