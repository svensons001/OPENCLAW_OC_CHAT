# OpenClaw OC_CHAT channel adapter

![OpenClaw OC_CHAT Clawy Logo](assets/oc_chat_logo.png)

This repository contains the OpenClaw-side channel adapter for `OC_CHAT`.

## Current scope

- OpenClaw channel manifest and configuration contract
- Relay client for opaque envelope upload, polling and acknowledgement
- Fail-closed outbound channel surface
- Contract tests for envelope validation and relay request mapping
- Versioned `OC-CHAT-ENVELOPE/1` contract in `docs/`

The adapter **does not send plaintext**. Outbound delivery remains disabled
until the versioned OC_CHAT E2E crypto contract is implemented and tested.
The relay token is a SecretRef/runtime value and must never be committed.

The current envelope contract validates version, endpoint fingerprints,
timestamps, expiry, bounded opaque payloads and signatures. It deliberately
does not guess the concrete key-discovery or cryptographic provider format.

## Separation of responsibilities

```text
Android OC_CHAT <-> opaque relay <-> this OpenClaw channel adapter <-> Gateway
```

- `OC_CHAT` owns mobile UI, peer identity and device-side crypto.
- `OC_CHAT_RELAY` transports opaque, signed encrypted envelopes.
- This plugin owns OpenClaw channel mapping and the OpenClaw-side endpoint key.
- OpenClaw core owns sessions, model turns and the shared message tool.

## Compatibility

The package currently targets OpenClaw `2026.10.9` and declares the plugin API
floor in `package.json`. Plugin APIs are experimental; contract tests must be
run against every supported OpenClaw version before release.

## Development

```sh
npm test
npm run check
```

The full runtime load requires an OpenClaw host dependency. No Gateway config,
plugin installation, pairing, or private key has been changed by this commit.
