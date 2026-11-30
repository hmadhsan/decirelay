# Meeting Reset — Product & Technical Spec

> **Note:** No issue tracker is configured in this repository yet (`.agents/` only). This spec is written to `SPEC.md` and can be published to your issue tracker once configured.

## Problem Statement

Teams accumulate recurring internal meetings over time until engineers and builders no longer have uninterrupted blocks of deep work. Existing calendar tools make it easy to schedule recurring meetings forever, but painful to audit, pause, or re-justify them. Leaders want a safe, structured way to run an "n8n-style" meeting reset: clear the calendar, see which meetings actually need to come back, and ensure the survivors are shorter and time-boxed.

## Solution

A **Meeting Reset & Re-justification** tool for **team leads, founders, and VPs** using **Google Calendar**:

1. **Dry-Run Preview**: Connects to Google Calendar, scans recurring internal meetings, calculates hours (and estimated cost) reclaimed, and lets the lead exclude critical meetings (e.g., 1:1s, customer calls).
2. **Soft-Pause (2–4 Weeks)**: Pauses the remaining recurring meetings and notifies attendees with a link to request restoration.
3. **Structured Restore + Lead Approval**: To bring a meeting back, a requester submits a short justification (goal, why it cannot be async, minimal required attendees, and a shorter default duration). The team lead approves or rejects.
4. **Auto-Expiry**: Restored meetings automatically expire (e.g., after 90 days) so zombie meetings do not creep back.

## User Stories

1. As a team lead, I want to connect my team's Google Calendar workspace, so that the tool can discover all recurring internal meetings.
2. As a team lead, I want to see a dry-run preview of all recurring meetings with total hours/week and estimated cost, so that I understand the impact before touching anyone's calendar.
3. As a team lead, I want to exclude specific meetings (such as 1:1s or external customer calls) from the reset, so that critical relationships are not disrupted.
4. As a team lead, I want to execute a soft-pause for a configurable window (e.g., 14 or 28 days), so that meetings are paused rather than permanently deleted on day one.
5. As a meeting attendee, I want to receive a clear notification when a recurring meeting is paused with a link to request restoration, so that I know why it disappeared and how to bring it back if needed.
6. As a meeting organizer or attendee, I want to submit a structured restore request (goal, why not async, required attendees, shorter duration), so that only genuinely necessary meetings return.
7. As a team lead, I want to review pending restore requests in one queue and approve or reject them, so that I can enforce the new meeting bar.
8. As a team lead, I want approved restored meetings to default to a shorter duration (e.g., 15 or 20 minutes) and an auto-expiry date (e.g., 90 days), so that surviving meetings stay lean.
9. As a team lead, I want unrestored meetings to be permanently purged when the soft-pause window ends, so that the reset actually sticks.
10. As a team lead, I want a dashboard showing hours saved per week, surviving meetings, and upcoming expirations, so that I can track the long-term impact of the reset.

## Implementation Decisions

- **Core State Machine (from `prototype-meeting-reset.html`)**:
  The reset lifecycle is modeled as a pure state machine with explicit phases (`idle` → `preview` → `paused` → `completed`) and per-meeting statuses (`active`, `excluded`, `paused`, `pending_restore`, `restored`, `expired`, `purged`).
  ```js
  // Key transitions validated in prototype-meeting-reset.html:
  // SCAN_CALENDAR: idle -> preview
  // TOGGLE_EXCLUDE: preview only (active <-> excluded)
  // EXECUTE_SOFT_PAUSE: preview -> paused (non-excluded -> paused, sets pauseEndsAtDay)
  // SUBMIT_RESTORE_REQUEST: paused|completed -> pending_restore
  // APPROVE_RESTORE: pending_restore -> restored (sets shorter duration + expiresAtDay)
  // REJECT_RESTORE: pending_restore -> paused
  // ADVANCE_DAYS: expires restored meetings at expiresAtDay; purges paused meetings at pauseEndsAtDay
  ```
- **Calendar Integration**: Google Calendar API (OAuth 2.0) for the MVP, scoped to reading recurring events, updating/pausing instances, and restoring approved events.
- **Persistence**: Store reset campaigns, meeting statuses, restore justifications, and approval audit logs in a relational database; treat Google Calendar as the external system of record for event state.

## Testing Decisions

- **Test external behavior, not implementation details**: Test the state machine transitions (e.g., illegal transitions like approving without a pending request, or excluding after pause) and calendar sync side effects through a single high-level service seam.
- **Modules to test**:
  - `MeetingResetEngine` (pure state transitions, hours-saved calculation, expiry/purge rules)
  - `CalendarSyncService` (mocked Google Calendar API responses for scan, pause, restore, purge)

## Out of Scope

- Microsoft Outlook / Office 365 integration (post-MVP)
- Individual-only personal calendar mode
- Automated AI rewriting of meeting agendas or Slack bot reminders

## Further Notes

- Prototype artifact: `prototype-meeting-reset.html` (open directly in any browser to test the state machine).
