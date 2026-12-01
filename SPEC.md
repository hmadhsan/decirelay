# DeciRelay — Product & Technical Specification

## Problem Statement

Growing teams spend so much time in meetings that they lack uninterrupted time for deep work. Recurring status meetings, standups, and syncs often produce no decisions or actions. DeciRelay replaces these meetings with AI-managed asynchronous workflows, resolves blockers through structured human decision-making, and gives teams visibility into which meetings are actually useful.

## Solution

DeciRelay is an AI-powered asynchronous coordination platform with three core capabilities:

### A. Async Communication
Replace routine meetings with structured async progress updates. Team members submit updates in their own time; AI identifies missing information and asks follow-up questions; AI generates summaries for review without a call.

### B. Blocker and Decision Resolution
1. Someone reports a blocker.
2. AI investigates and gathers context.
3. AI asks follow-up questions to surface missing information.
4. AI identifies the decision-maker and prepares a decision request (context, options, recommendation).
5. The decision-maker receives the request and approves, rejects, or requests more information.
6. Approved decisions spawn actions with owners and deadlines, tracked until resolution.

**AI never approves or rejects decisions independently.**

### C. Meeting Intelligence
Identify recurring meetings that could become async workflows. Score meetings by async-replaceability. Recommend meetings to shorten, replace, or keep (requires lead approval). Track time saved from replaced meetings.

## User Stories

1. As a team lead, I want to create async update requests for my team, so that status meetings can be replaced with written updates.
2. As a team member, I want to submit my async update in my own time, so I don't need to attend a status meeting.
3. As a team lead, I want AI to review async submissions and ask follow-up questions, so that missing information is surfaced before decisions are made.
4. As a team member, I want to report a blocker, so that the right people can help unblock me.
5. As a decision-maker, I want to receive a structured decision request with context and options, so that I can approve or reject with full information.
6. As a team lead, I want to see which meetings could be replaced with async workflows, so that I can reclaim my team's time.
7. As a team lead, I want to track time saved from replaced meetings, so that I can measure the impact of DeciRelay.

## Implementation Decisions

- **Modular Monolith**: Single deployable unit; pure domain logic separated from UI and external adapters.
- **Database**: SQLite via Drizzle ORM; every tenant-scoped table includes `workspace_id`.
- **Auth**: JWT session cookie (`dr_session`); middleware enforces auth on all non-public routes; workspace isolation enforced on every query.
- **AI Isolation**: AI module (`ai/`) is isolated from core business logic; all AI outputs flagged `isAiGenerated`; AI never mutates decision state directly.
- **Integrations**: Slack first, then Linear, Notion, Google Calendar. Real connection status shown; no fake integration states.
- **Persistence**: All workflows (async updates, decision requests, meeting insights) persisted in database.

## Out of Scope

- AI independently approving or rejecting business decisions.
- Automatically cancelling meetings without human approval.
- Microsoft Outlook / Office 365 integration (post-MVP).
- Notion write operations (read-only context retrieval).

## Further Notes

Positioning: "Give teams their working time back." — "Replace unnecessary meetings with AI-managed asynchronous workflows. Keep decisions moving, resolve blockers and give your team more time to focus."
