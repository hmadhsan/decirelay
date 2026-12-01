# Architecture — DeciRelay

## Architectural Style
**Modular Monolith** — single deployable application with strict internal module boundaries. No microservices for the MVP.

## Core Modules

1. **Domain Engine (`domain/`)**: Pure, framework-free business logic.
   - `async-update-engine.ts` — async update lifecycle (open → collecting → closed), AI follow-up question rules.
   - `decision-engine.ts` — decision request lifecycle (pending → approved/rejected/more_info), action assignment rules.
   - `meeting-intelligence-engine.ts` — meeting scoring, async-replaceability, time-saved calculation.

2. **AI (`ai/`)**: Isolated module for investigating blockers, summarizing async updates, generating follow-up questions, scoring meetings. Never mutates state directly. All outputs flagged `isAiGenerated`.

3. **Integrations (`integrations/`)**: External API adapters.
   - `slack.ts` — Slack OAuth, message sending, interactive responses.
   - `linear.ts` — Linear OAuth, issue reading, status updates.
   - `notion.ts` — Notion read-only context retrieval.
   - `google-calendar.ts` — Calendar scanning (existing).

4. **Application Services**: Orchestrate transactions (e.g., create async update + write audit log).

5. **API & UI**: Thin transport and presentation layers delegating to application services.

## Data Flow Rules
- AI actions are separate from human approval. AI never writes to `decision_requests` with an approved/rejected status directly.
- Every important decision creates an `audit_logs` record with actor, timestamp, and reason.
- Workflows are persisted in the database; no reliance on temporary frontend state.
- Every query/mutation is scoped by `workspace_id` from the authenticated session.

## Standard 10-Step AI Development Workflow
1. Read relevant requirements (`docs/REQUIREMENTS.md`, `docs/USER_FLOWS.md`).
2. Inspect existing implementation.
3. Identify affected files and dependencies.
4. Prepare a small implementation plan.
5. Identify risks and unclear decisions.
6. Implement in small steps.
7. Add or update tests.
8. Run quality checks.
9. Request independent review for important changes.
10. Summarize changes, tests run, and remaining issues.
