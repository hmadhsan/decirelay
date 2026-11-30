# Integrations — DeciRelay

## MVP: Google Calendar
- **Auth**: OAuth 2.0 with minimal required scopes for reading/updating recurring calendar events.
- **Operations**:
  - Scan recurring internal events.
  - Soft-pause (cancel/decline upcoming instances in the pause window without deleting the series metadata).
  - Restore approved meetings with updated shorter duration.
  - Purge unrestored meetings after the pause window closes.
- **Resilience**: Handle rate limits (exponential backoff) and partial sync failures without corrupting local state.

## Post-MVP (Out of Scope for Initial Release)
- **Slack**: Send pause notifications, collect restore justifications, and post approval prompts.
- **Linear**: Link recurring syncs to active project blockers or convert meetings into tracked issues.
- **Microsoft Outlook / 365**: Enterprise calendar support.
