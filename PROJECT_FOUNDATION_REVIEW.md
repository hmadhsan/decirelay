# Project Foundation Review — DeciRelay

## 1. Files Created
- **Root Instruction & Overview Files**:
  - `AGENTS.md` — Shared AI agent instructions (context, architecture, AI behaviour, state rules, security, testing, workflow).
  - `CLAUDE.md` — Claude Code-specific instructions referencing `@AGENTS.md`, `.claude/agents/`, and safety gates.
  - `README.md` — Product overview, proposed stack, documentation links, and current status.
- **Product & Engineering Documentation (`docs/`)**:
  - `docs/PRODUCT.md`, `docs/REQUIREMENTS.md`, `docs/USER_FLOWS.md`, `docs/ARCHITECTURE.md`, `docs/DATABASE.md`, `docs/API.md`, `docs/INTEGRATIONS.md`, `docs/SECURITY.md`, `docs/AI_BEHAVIOUR.md`, `docs/TESTING.md`, `docs/ERROR_HANDLING.md`, `docs/OBSERVABILITY.md`, `docs/DECISIONS.md`.
- **Specialised AI Agents (`.claude/agents/`)**:
  - `architect.md`, `code-reviewer.md`, `test-engineer.md`, `security-reviewer.md`, `product-reviewer.md`.

## 2. Important Decisions
- **Modular Monolith**: Chosen for MVP simplicity and transactional consistency.
- **Soft-Pause Before Purge**: 14–28 day pause window with structured restore requests and 90-day auto-expiry on survivors.
- **Google Calendar First**: Deferred Outlook/365, Slack, and Linear to post-MVP.
- **No Duplicated Skills**: Preserved `.agents/skills/` as-is; did not create `.claude/skills/` or any new `SKILL.md` files.

## 3. Unresolved Questions
1. **Tech Stack Selection**: Exact TypeScript framework (e.g., Next.js vs. Fastify/Express), ORM (e.g., Drizzle vs. Prisma), and hosting/job-queue choice are not yet finalized.
2. **Issue Tracker**: No issue tracker is configured yet for publishing `SPEC.md` tasks.
3. **Google Workspace Admin vs. Per-User OAuth**: Whether the MVP will use domain-wide delegation or organizer-level OAuth tokens for pausing meetings.

## 4. Existing Skills Identified as Useful
From `.agents/skills/`:
- `tdd` — Test-driven development for `MeetingResetEngine` and service seams.
- `code-review` — Independent standards + spec review.
- `diagnosing-bugs` — Systematic debugging when issues arise.
- `codebase-design` — Designing deep, clean module interfaces.
- `setup-pre-commit` — Setting up Husky, lint-staged, typecheck, and test hooks once the TypeScript repo is initialized.
- `domain-modeling` — Refining `GLOSSARY.md` and ADRs as the domain grows.

## 5. Recommended Next Steps
1. Finalize the TypeScript stack (framework, ORM, test runner) and initialize `package.json` + `tsconfig.json` (`strict: true`).
2. Configure ESLint, Prettier, test runner, and `setup-pre-commit`.
3. Implement `MeetingResetEngine` first using `tdd`, lifting the validated state machine from `prototype-meeting-reset.html`.
