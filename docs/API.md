# API Design — DeciRelay (MVP)

*(Proposed API structure — not yet implemented)*

## Principles
- **Backend-Enforced Auth**: Every endpoint verifies session/token and `workspace_id` ownership.
- **Strict Input Validation**: Validate all request bodies and query params at the boundary (e.g., Zod schemas).
- **Consistent Error Format**: Return structured JSON errors (`{ error: { code, message, details? } }`) with appropriate HTTP status codes (`400`, `401`, `403`, `404`, `409` for illegal state transitions).

## Core Endpoints (MVP)
- `POST /api/campaigns/scan` — Trigger Google Calendar scan and create/update `preview` campaign.
- `PATCH /api/campaigns/:id/meetings/:meetingId/exclude` — Toggle exclusion during `preview`.
- `POST /api/campaigns/:id/pause` — Execute soft-pause.
- `POST /api/meetings/:id/restore-requests` — Submit structured restore request.
- `POST /api/restore-requests/:id/approve` — Lead approves restore request.
- `POST /api/restore-requests/:id/reject` — Lead rejects restore request.
- `GET /api/campaigns/:id` — Fetch campaign state, hours saved, and meeting statuses.
