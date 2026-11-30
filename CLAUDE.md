# CLAUDE.md — DeciRelay

@AGENTS.md

## How Claude Should Work in This Repo

### Planning & Implementation
1. Always read `AGENTS.md` and `SPEC.md` first.
2. Before writing code, inspect existing files and produce a brief, concrete plan (affected files, dependencies, risks, and unclear decisions).
3. Implement in small, verifiable steps. Keep domain logic pure and separate from UI and AI adapters.
4. Use existing skills in `.agents/skills/` when relevant (e.g., `tdd`, `code-review`, `diagnosing-bugs`, `codebase-design`). Do not create `.claude/skills/` or duplicate installed skills.

### Using Specialised Agents (`.claude/agents/`)
Delegate independent review and specialized analysis to the agents in `.claude/agents/`:
- `architect`: Review architecture, module boundaries, and unnecessary complexity (read-only by default).
- `code-reviewer`: Independent review for bugs, security, data integrity, and maintainability (read-only).
- `test-engineer`: Design test cases, edge cases, and state transition coverage.
- `security-reviewer`: Review auth, workspace isolation, and credential handling.
- `product-reviewer`: Verify alignment with `SPEC.md` and `docs/PRODUCT.md`; challenge scope creep.

Never assign multiple agents to edit the same files simultaneously.

### Permissions & Safety Rules
Require explicit human approval before:
- Destructive database changes or migrations.
- Production data modifications.
- Changes to authentication, authorization, or workspace isolation.
- Sensitive external actions (e.g., sending real emails/Slack messages or modifying real user calendars).

### Before Completing Work
- Run all available checks (typecheck, lint, tests) and report exact outputs.
- Request an independent review from `code-reviewer` (and `security-reviewer` / `product-reviewer` when applicable) for non-trivial changes.
- Summarize changes, tests run, and any remaining open questions.
