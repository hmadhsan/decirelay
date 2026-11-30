# Security & Privacy — DeciRelay

*(Documented requirements — not yet implemented)*

## Authentication & Authorization
- Enforce authentication and role-based authorization (`lead` vs. `member`) on the backend for every endpoint.
- Only authorized leads/admins can execute workspace-wide scans, soft-pauses, or approve/reject restore requests.

## Workspace Isolation
- Every query and mutation must be scoped by `workspace_id` derived from the authenticated session, never from untrusted client input.

## Credential & Data Protection
- Encrypt OAuth tokens (`integration_credentials`) at rest.
- Never log secrets, OAuth tokens, or raw calendar attendee PII unnecessarily.
- Never expose credentials or internal error stack traces to the frontend.
- Require explicit human approval for destructive database changes, permission changes, or sensitive external calendar actions.
