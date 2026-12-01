# AGENTS.md — DeciRelay

Shared instructions for all AI coding agents (Antigravity, Claude Code, Codex, Cursor, etc.).

## 1. Project Context & Goals
**DeciRelay** is an AI-powered asynchronous coordination platform that helps teams reduce unnecessary meetings and get more actual work done.
- **Core message:** "Give teams their working time back."
- **Three core capabilities:**
  - **A. Async Communication:** Replace routine meetings with structured async progress updates; AI follow-up questions and summaries.
  - **B. Blocker and Decision Resolution:** Report blockers → AI investigates → decision requests → human approval → action tracking until resolution.
  - **C. Meeting Intelligence:** Identify async-replaceable meetings; score and recommend; track time saved.
- **Integrations (in order):** Slack → Linear → Notion → Google Calendar.

## 2. Required Reading Before Implementation
1. `SPEC.md` — current product & technical specification.
2. `docs/PRODUCT.md` & `docs/REQUIREMENTS.md` — vision, scope, and MVP requirements.
3. `docs/USER_FLOWS.md` — core user journeys.
4. `docs/ARCHITECTURE.md` & `docs/DECISIONS.md` — modular monolith boundaries and ADRs.
5. `docs/AI_BEHAVIOUR.md` & `docs/SECURITY.md` — AI guardrails and authorization rules.

## 3. Architecture & Code Quality Rules
- **Modular Monolith**: Keep everything in a single deployable unit for the MVP. Do not introduce microservices.
- **Separation of Concerns**:
  - Keep domain/business logic (e.g., `async-update-engine`, `decision-engine`) pure and separate from UI components and external API adapters.
  - Keep AI operations (prompting, structured output parsing, evidence extraction) isolated from core business logic.
- **TypeScript Standards**: Strict mode (`strict: true`), no `any`, explicit return types on public module boundaries, validate external inputs at boundaries (e.g., Zod).
- **Avoid Over-Engineering**: Do not add abstractions, factories, or dependencies without a clear immediate need.

## 4. Database & Migrations
- Use database transactions whenever multiple state changes must succeed together (e.g., approving a decision + recording the audit log).
- Never run destructive migrations or production data changes without explicit human approval.

## 5. API & Integrations
- Validate all incoming payloads and webhook signatures.
- Make background jobs and webhook handlers idempotent (safe to retry, no duplicate decision requests or actions).
- Respect rate limits and handle partial failures gracefully.
- Show real integration connection status; never pretend a disconnected integration is connected.

## 6. AI Behaviour Rules
- **AI investigates and recommends; humans decide.** AI must never approve or reject decisions on behalf of authorized users.
- Keep AI-generated recommendations clearly separated from verified facts.
- Include supporting evidence for important AI claims where available.
- Validate structured AI outputs before using them; handle incomplete, invalid, or uncertain responses safely.
- Never expose secrets or unnecessary sensitive data in prompts or logs.

## 7. Blocker & Decision State Rules
- Use explicit, validated state transitions; reject illegal transitions.
- Maintain an audit history of all important decisions (who approved/rejected, when, reason, supporting info).
- Do not mark a blocker resolved merely because a decision was approved—verify that the follow-up action completed.

## 8. Security & Privacy
- Enforce authorization on the backend for every request.
- Enforce strict workspace isolation—users must never access another workspace's data.
- Protect integration credentials (encrypted at rest, never logged or exposed to the frontend).

## 9. Testing & Quality Checks
- Test external behavior through high-level seams, not implementation details.
- Cover state transitions, authorization/workspace isolation, and idempotency.
- **Note**: Tooling (TypeScript, ESLint, Prettier, test runner, secret scanning) is **documented as recommended** in `docs/TESTING.md` and not yet configured in this repo. Do not claim checks pass unless they actually exist and were run.

## 10. Multi-Agent & Git Workflow
- Follow the 10-step workflow in `docs/ARCHITECTURE.md` (read requirements → inspect code → plan → implement in small steps → test → check → independent review → summarize).
- Never assign multiple agents to edit the same files simultaneously.
- Use existing installed skills in `.agents/skills/` (e.g., `tdd`, `code-review`, `diagnosing-bugs`, `grill-me`, `to-spec`). Do not create new skills or duplicate installed ones.

## 11. Before Completing Any Task
- Verify all changes against `SPEC.md` and `docs/REQUIREMENTS.md`.
- Run all available quality checks and report exact results.
- Summarize what changed, what was tested, and any remaining issues or assumptions.
