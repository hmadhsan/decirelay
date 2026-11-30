# Observability & Audit History — DeciRelay

## Audit History
Maintain an immutable `audit_logs` record for all important actions:
- Campaign created / scanned / soft-paused / completed
- Meeting excluded / included
- Restore request submitted, approved, or rejected (including `actor_id`, `reason`, and timestamp)
- Meeting expired or purged

## Logging & Monitoring
- Use structured JSON logging with `workspace_id`, `campaign_id`, and `request_id` correlation IDs.
- Never log OAuth tokens, secrets, or full prompt payloads containing sensitive data.
- Track key metrics: hours reclaimed per campaign, restore approval rate, and calendar sync failure rate.
