# OC_CHAT envelope contract v1

The relay accepts and returns only this JSON envelope. `payload` is an opaque
base64/base64url value; the relay never parses or decrypts it.

```json
{
  "version": 1,
  "id": "message-id",
  "sender": "sender-key-fingerprint",
  "recipient": "recipient-key-fingerprint",
  "createdAt": 1730899200000,
  "expiresAt": 1730899500000,
  "payload": "base64-encoded-e2e-ciphertext",
  "signature": "base64-encoded-signature"
}
```

Rules:

- `version` is exactly `1`.
- `id`, `sender`, and `recipient` are stable endpoint identifiers.
- `createdAt` may be at most five minutes in the future and must be within the
  accepted TTL window.
- `expiresAt` is after `createdAt` and within the configured maximum TTL.
- `payload` and `signature` are non-empty base64/base64url strings.
- The signature covers a canonical serialization of all fields except
  `signature`; canonicalization and the concrete E2E algorithm remain a
  separate provider contract and must not be guessed by the relay.

The current adapter remains fail-closed until an approved provider implements
that provider contract and passes cross-endpoint test vectors.
