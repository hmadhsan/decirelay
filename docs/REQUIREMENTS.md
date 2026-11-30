# Requirements — DeciRelay (MVP)

## Functional Requirements
1. **Workspace & Calendar Connection**: Connect a team's Google Calendar workspace via OAuth 2.0.
2. **Dry-Run Preview**: Scan recurring internal meetings, calculate weekly hours and estimated cost, and allow the lead to exclude critical meetings (e.g., 1:1s, external calls).
3. **Soft-Pause Execution**: Pause non-excluded recurring meetings for a configurable window (default 14–28 days) and notify attendees with a restore-request link.
4. **Structured Restore Request**: Allow attendees/organizers to request restoration by providing: goal, why it cannot be async, minimal required attendees, and a shorter duration.
5. **Lead Approval Queue**: Allow the team lead to approve or reject pending restore requests with a recorded reason.
6. **Auto-Expiry & Purge**: Automatically expire restored meetings after 90 days (requiring re-justification) and purge unrestored meetings when the soft-pause window ends.
7. **Audit History**: Record all state transitions, approvals, rejections, and actors.

## Non-Functional Requirements
- **Security**: Strict workspace isolation; backend-enforced authorization; encrypted integration credentials.
- **Reliability**: Idempotent background jobs and webhook handlers; transactional state updates.
- **Maintainability**: Modular monolith with pure domain logic separated from UI and external adapters.
- **Clarity**: Explicit state machine transitions; illegal transitions must be rejected.
