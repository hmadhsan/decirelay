# Testing & Quality Checks — DeciRelay

*(Recommended tooling and strategy — not yet configured in this repository)*

## Testing Strategy
Test external behavior through high-level seams, not implementation details.
- **Unit Tests**: Pure domain logic (`MeetingResetEngine` state transitions, illegal transition rejection, hours-saved calculation, 90-day expiry).
- **Integration Tests**: Application services + database transactions + mocked Google Calendar API adapter (verifying workspace isolation and idempotency).
- **End-to-End Tests**: Critical user flows (Dry-Run → Soft-Pause → Restore Request → Lead Approval).
- **AI Behaviour Tests**: Validate structured output parsing and graceful handling of malformed/uncertain AI responses.

## Recommended Quality Checks (Before Merging)
- TypeScript strict mode (`tsc --noEmit`)
- ESLint & Prettier formatting check
- Unit & integration test suite
- Dependency vulnerability check (`pnpm audit`) & secret scanning
- Database migration safety check
