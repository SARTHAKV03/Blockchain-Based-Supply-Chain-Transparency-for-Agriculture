# TASK-003 Secret Rotation Inventory

| Area | Repository result | Required operator action |
|---|---|---|
| PostgreSQL / database | Live values removed from local env; tracked templates use placeholders. | Rotate the database credential and update the deployment secret. |
| JWT access / refresh | Unsafe source fallback removed; access and refresh secrets are required environment variables. | Generate two different strong secrets and update every deployment. |
| SMTP | Local credential fields cleared; runtime uses `SMTP_PASSWORD` consistently. | Rotate the SMTP password and update the deployment secret. |
| AWS | Local access fields cleared. | Rotate access keys, deactivate old keys, and use an IAM role or secret manager where possible. |
| Blockchain deployment key | Local private key cleared. | Generate or provision a new test/mainnet deployment key; transfer funds only to a key explicitly controlled by the operator. |
| RPC/API providers | Local RPC/API key fields cleared. | Rotate provider keys and configure them only in deployment secrets. |
| Session | Local session secret cleared. | Generate a strong secret and update the deployment. |

## Verification

- Run `npm run security:scan`.
- Run Gitleaks against the worktree and all refs where available:
  - `gitleaks detect --source . --config .gitleaks.toml --no-git`
  - `gitleaks detect --source . --config .gitleaks.toml`
- Confirm provider-side old credentials are revoked.
- Confirm all application and deployment smoke tests pass with the rotated secrets.

No live private key or provider credential should be added to Git. Files matching local env and key formats are ignored by Git.
