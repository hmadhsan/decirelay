# Architecture — DeciRelay (MVP)

## Architectural Style
**Modular Monolith** — single deployable application with strict internal module boundaries. No microservices for the MVP.

## Core Modules
1. **Domain Engine (`meeting-reset`)**: Pure state machine (`idle` → `preview` → `paused` → `completed`) and per-meeting lifecycle (`active`, `excluded`, `paused`, `pending_restore`, `restored`, `expired`, `purged`). Zero framework, DB, or HTTP imports.
2. **Calendar Adapter (`integrations/google-calendar`)**: OAuth 2.0, event scanning, pausing, restoring, and purging via Google Calendar API.
3. **AI Assistant (`ai`)**: Isolated module for investigating meeting context, suggesting async alternatives, and validating structured outputs. Never mutates state directly.
4. **Application Services**: Orchestrate transactions (e.g., update meeting status + write audit log + enqueue calendar sync).
5. **API & UI**: Thin transport and presentation layers delegating to application services.

## Standard 10-Step AI Development Workflow
1. Read relevant requirements (`SPEC.md`, `docs/`).
2. Inspect existing implementation.
3. Identify affected files and dependencies.
4. Prepare a small implementation plan.
5. Identify risks and unclear decisions.
6. Implement in small steps.
7. Add or update tests.
8. Run quality checks.
9. Request independent review for important changes.
10. Summarize changes, tests run, and remaining issues.
