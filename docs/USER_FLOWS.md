# User Flows — DeciRelay (MVP)

## 1. Dry-Run & Soft-Pause Flow (Team Lead)
1. Lead connects Google Calendar workspace.
2. System scans recurring internal meetings and displays **Dry-Run Preview** (hours/week, estimated cost).
3. Lead excludes critical meetings (e.g., 1:1s, customer calls).
4. Lead executes **Soft-Pause** (e.g., 14 days).
5. System transitions non-excluded meetings to `paused`, updates calendar instances, and notifies attendees with a restore link.

## 2. Restore Request Flow (Organizer / Attendee)
1. Attendee clicks the restore link from the pause notification.
2. Attendee fills out the structured form: goal, why not async, minimal attendees, shorter duration (e.g., 20m).
3. System transitions meeting to `pending_restore` and notifies the team lead.

## 3. Approval & Auto-Expiry Flow (Team Lead)
1. Lead reviews the pending request in the approval queue.
2. **Approve**: Meeting transitions to `restored` with the shorter duration and an `expires_at` date (+90 days). Calendar is updated.
3. **Reject**: Meeting returns to `paused` with a recorded reason.
4. **90-Day Expiry**: When `expires_at` is reached, meeting transitions to `expired` and must be re-justified to continue.
5. **End of Pause Window**: Any meeting still `paused` when the window ends transitions to `purged`.
