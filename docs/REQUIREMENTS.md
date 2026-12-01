# Requirements — DeciRelay

## Functional Requirements

### Async Communication (Capability A)
1. **Async updates:** Team leads create async update requests (e.g., daily standup, status check-in) with questions/prompts for participants.
2. **Update submissions:** Team members submit updates in their own time through the dashboard.
3. **AI follow-up questions:** AI reviews submissions, identifies missing information, and asks relevant follow-up questions.
4. **AI summaries:** AI generates summaries of async updates for team review without a meeting.

### Blocker and Decision Resolution (Capability B)
5. **Report blockers:** Any team member can report a blocker with context, priority, and owner.
6. **AI investigation:** AI investigates blockers, gathers context, identifies missing information, and recommends a decision-maker.
7. **Decision requests:** Structured decision requests (context, options, recommendation) routed to the right person.
8. **Human approval:** Decision-maker approves, rejects, or requests more information. AI never decides independently.
9. **Action tracking:** Approved decisions create actions with owners and deadlines, tracked until verified complete.
10. **Audit history:** All decisions, approvals, rejections, and actors recorded.

### Meeting Intelligence (Capability C)
11. **Meeting identification:** Identify recurring meetings that could become async workflows.
12. **Meeting scoring:** Score meetings by async-replaceability, decision density, and attendee engagement.
13. **Recommendations:** Recommend meetings to shorten, replace, or keep (requires lead approval to act on).
14. **Time saved tracking:** Track hours saved from replaced meetings.

### Integrations
15. **Slack:** Connect Slack workspace; receive updates, report blockers, request approvals, send notifications.
16. **Linear:** Connect Linear workspace; read issues, connect blockers, update issue status.
17. **Integration status:** Show actual connection status per integration; never pretend a disconnected integration is connected.

### Workspace & Auth
18. **Workspaces & users:** Multi-tenant workspaces with lead/member roles.
19. **Authentication:** JWT session-based auth with workspace isolation on every request.

## Non-Functional Requirements
- **Security:** Strict workspace isolation; backend-enforced authorization; encrypted integration credentials at rest.
- **Reliability:** Idempotent operations; transactional state updates; loading/error/empty/success states in UI.
- **Maintainability:** Modular monolith; pure domain logic separated from UI and external adapters; AI operations isolated from core business logic.
- **Clarity:** Explicit, validated state transitions; illegal transitions rejected.

## Out of Scope
- Automatically cancelling meetings without human approval.
- AI independently approving business decisions.
- Microsoft Outlook / Office 365 integration (post-MVP).
- Notion as a write destination (read-only context retrieval).
