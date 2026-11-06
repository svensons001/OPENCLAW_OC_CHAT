import { createChatChannelPlugin, createChannelPluginBase } from 'openclaw/plugin-sdk/channel-core';
import { RelayClient } from './relay-client.js';

function section(cfg) {
  return cfg?.channels?.['oc-chat'] ?? {};
}

function resolveAccount(cfg, accountId) {
  const value = section(cfg);
  if (!value.relayUrl || !value.relayToken || !value.peerId) throw new Error('oc-chat: relayUrl, relayToken and peerId are required');
  return { accountId: accountId ?? value.accountId ?? 'default', relayUrl: value.relayUrl, relayToken: value.relayToken, peerId: value.peerId };
}

export const ocChatChannel = createChatChannelPlugin({
  base: createChannelPluginBase({
    id: 'oc-chat',
    config: {
      listAccountIds: () => ['default'],
      resolveAccount,
      inspectAccount(cfg) {
        const value = section(cfg);
        return { enabled: Boolean(value.relayUrl && value.relayToken && value.peerId), configured: Boolean(value.relayUrl && value.relayToken && value.peerId), tokenStatus: value.relayToken ? 'available' : 'missing' };
      },
    },
    setup: {
      applyAccountConfig: ({ cfg, input }) => ({ ...cfg, channels: { ...cfg.channels, 'oc-chat': { ...section(cfg), ...input } } }),
    },
  }),
  capabilities: { chatTypes: ['direct'] },
  security: { dm: { channelKey: 'oc-chat', defaultPolicy: 'allowlist', resolveAllowFrom: () => [] } },
  outbound: {
    base: {
      async sendText({ to }) {
        // Deliberately fail closed until OC_CHAT's versioned E2E crypto contract
        // is wired in. Never send OpenClaw plaintext to the relay.
        if (!to) return { ok: false, error: new Error('oc-chat: recipient_required') };
        return { ok: false, error: new Error('oc-chat: E2E crypto provider is not configured') };
      },
    },
  },
});

export function createConfiguredRelayClient(account) {
  return new RelayClient(account);
}
