# Error Handling & Recovery — DeciRelay

## State Machine Errors
- Reject illegal state transitions explicitly (e.g., approving a meeting without a pending restore request, or excluding a meeting after soft-pause) with a `409 Conflict` and a clear domain message.

## External Integration & Job Failures
- **Idempotency**: Background jobs (calendar sync, pause notifications, expiry checks) must use idempotency keys so retries never send duplicate notifications or create duplicate restore requests.
- **Retries**: Use exponential backoff for transient Google Calendar API rate limits (`429`) or `5xx` errors.
- **Partial Failures**: If pausing 1 of 20 meetings fails, record the failure per meeting and allow safe retry without re-pausing already-paused meetings.
