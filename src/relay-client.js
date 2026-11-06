import { ENVELOPE_VERSION, assertEncryptedPayload, validateOpaqueEnvelope } from './protocol.js';

export class RelayClient {
  constructor({ relayUrl, relayToken, fetchImpl = globalThis.fetch }) {
    if (!relayUrl || !relayToken) throw new Error('relay_url_and_token_required');
    this.baseUrl = relayUrl.replace(/\/$/, '');
    this.relayToken = relayToken;
    this.fetch = fetchImpl;
  }

  async request(path, init = {}) {
    const response = await this.fetch(`${this.baseUrl}${path}`, {
      ...init,
      headers: {
        authorization: `Bearer ${this.relayToken}`,
        ...(init.body ? { 'content-type': 'application/json' } : {}),
        ...(init.headers ?? {}),
      },
    });
    const body = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(`relay_${response.status}:${body.error ?? 'request_failed'}`);
    return body;
  }

  async sendOpaque({ id, sender, recipient, payload, signature, expiresAt, createdAt = Date.now() }) {
    assertEncryptedPayload(payload);
    const envelope = { version: ENVELOPE_VERSION, id, sender, recipient, payload, signature, expiresAt, createdAt };
    validateOpaqueEnvelope(envelope);
    return this.request('/v1/envelopes', { method: 'POST', body: JSON.stringify(envelope) });
  }

  async poll(recipient, { after, limit = 50 } = {}) {
    const query = new URLSearchParams({ limit: String(limit) });
    if (after) query.set('after', after);
    return this.request(`/v1/inbox/${encodeURIComponent(recipient)}?${query}`);
  }

  async acknowledge(recipient, ids) {
    if (!Array.isArray(ids) || ids.some((id) => typeof id !== 'string')) throw new Error('invalid_ack_ids');
    return this.request(`/v1/inbox/${encodeURIComponent(recipient)}/ack`, { method: 'POST', body: JSON.stringify({ ids }) });
  }
}
