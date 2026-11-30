# Database Design — DeciRelay (MVP)

*(Proposed schema — not yet implemented)*

## Core Entities
- **`workspaces`**: `id`, `name`, `created_at`
- **`users`**: `id`, `workspace_id`, `email`, `role` (`lead` | `member`), `created_at`
- **`integration_credentials`**: `id`, `workspace_id`, `provider` (`google_calendar`), `encrypted_tokens`, `expires_at`
- **`reset_campaigns`**: `id`, `workspace_id`, `phase` (`idle` | `preview` | `paused` | `completed`), `pause_ends_at`, `created_by`, `created_at`
- **`meetings`**: `id`, `workspace_id`, `campaign_id`, `external_event_id`, `title`, `original_minutes_per_week`, `restored_minutes_per_week`, `status`, `excluded`, `expires_at`
- **`restore_requests`**: `id`, `meeting_id`, `requested_by`, `goal`, `why_not_async`, `requested_minutes`, `status` (`pending` | `approved` | `rejected`), `reviewed_by`, `review_reason`, `created_at`
- **`audit_logs`**: `id`, `workspace_id`, `actor_id`, `entity_type`, `entity_id`, `action`, `metadata_json`, `created_at`

## Key Constraints
- Every tenant-scoped table includes `workspace_id` with indexed foreign keys.
- Use database transactions whenever updating `meetings` + `restore_requests` + `audit_logs` together.
- Enforce idempotency keys on background job / webhook tables to prevent duplicate actions.
