# DeciRelay

**DeciRelay** is an AI-powered team coordination platform that helps startups reduce unnecessary meetings through structured asynchronous workflows.

## Overview
DeciRelay identifies blockers and meeting bloat, investigates context, asks relevant questions, routes decisions to the right people, collects human approvals, and tracks follow-up actions until completion.

### Current MVP Focus
**Meeting Reset & Re-justification** (inspired by the n8n calendar reset playbook):
1. **Dry-Run Preview**: Scan recurring internal Google Calendar meetings, calculate hours/cost reclaimed, and exclude critical meetings (e.g., 1:1s, external calls).
2. **Soft-Pause (2–4 Weeks)**: Pause remaining recurring meetings and notify attendees with a restore link.
3. **Structured Restore + Lead Approval**: Requesters must justify the goal, why it cannot be async, minimal attendees, and a shorter duration.
4. **90-Day Auto-Expiry**: Restored meetings automatically expire unless re-justified.

## Proposed Technology Stack
*(Recommended for MVP — not yet initialized)*
- **Language**: TypeScript (strict mode)
- **Architecture**: Modular Monolith
- **Integrations**: Google Calendar API (MVP), Slack & Linear (post-MVP)
- **Database**: PostgreSQL (with transactional guarantees)

## Documentation
- [SPEC.md](SPEC.md) — Current product & technical specification
- [AGENTS.md](AGENTS.md) — Shared AI agent instructions
- [CLAUDE.md](CLAUDE.md) — Claude Code-specific instructions
- [docs/PRODUCT.md](docs/PRODUCT.md) — Vision, problem, target users, principles
- [docs/REQUIREMENTS.md](docs/REQUIREMENTS.md) — Functional & non-functional requirements
- [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) — Modular monolith architecture & workflow
- [docs/DECISIONS.md](docs/DECISIONS.md) — Architectural & product decisions (ADRs)

## Local Development
Application code has not been initialized yet.
To explore the interactive state-machine logic prototype, open `prototype-meeting-reset.html` directly in any web browser.

## Project Status
**Foundation & Planning** — Product specification, logic prototype, and AI development guidelines are established. Application implementation has not started.
