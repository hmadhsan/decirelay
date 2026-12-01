# Product Vision & Principles — DeciRelay

## Vision
Give teams their working time back.

DeciRelay is an AI-powered asynchronous coordination platform that helps teams reduce unnecessary meetings and get more actual work done. We replace meetings that can be handled asynchronously with intelligent AI-managed workflows — without becoming another isolated project management tool.

## Core Positioning

**DeciRelay**
"Give teams their working time back."

**Description:**
"Replace unnecessary meetings with AI-managed asynchronous workflows. Keep decisions moving, resolve blockers and give your team more time to focus."

## Three Core Capabilities

### A. Async Communication
Replace routine meetings with structured asynchronous workflows.
- Daily standups become async progress updates.
- Status meetings become automatic progress summaries.
- Team members submit updates in their own time.
- AI identifies missing information and asks relevant follow-up questions.
- Team members review updates without attending a call.

### B. Blocker and Decision Resolution
1. Someone reports that their work is blocked.
2. AI investigates the issue and gathers relevant context.
3. AI asks questions to understand what's missing.
4. It identifies the person who needs to make a decision.
5. The right person receives a decision request with context and possible options.
6. A human approves, rejects, or requests more information.
7. DeciRelay assigns the next action and tracks it until resolution.

**Guardrail:** AI investigates, recommends, and coordinates. It must not independently approve important business decisions.

### C. Meeting Intelligence
Help teams understand which meetings are actually useful.
- Identify recurring meetings that could become async workflows.
- Collect feedback from participants.
- Show which meetings repeatedly produce no decisions or actions.
- Recommend meetings to shorten, replace, or keep.
- Track whether teams are actually saving time.

**Guardrail:** Never automatically cancel meetings without human approval.

## Integrations (in order)
1. **Slack:** Receive updates, report blockers, ask questions, request approvals, send notifications.
2. **Linear:** Read issues, connect blockers to existing work, update issue status.
3. **Notion:** Retrieve relevant documentation and project context.
4. **Google Calendar:** Understand recurring meetings, collect meeting feedback, support meeting replacement workflows.

## Product Principles
1. **AI investigates, humans decide.** AI never approves or rejects decisions on behalf of users.
2. **Every important decision has a record, owner, and outcome.**
3. **Workflows are persistent.** No reliance on temporary frontend state.
4. **Strict workspace isolation.** Users never access another workspace's data.
5. **No fake integrations.** Show actual connection status; do not pretend integrations work.
6. **Do not eliminate every meeting.** Keep meetings that genuinely need real-time discussion.

## What We Avoid
- Another project management tool.
- A generic AI chatbot.
- A meeting transcription tool.
- A simple task tracker.
- A tool that tries to eliminate every meeting.
