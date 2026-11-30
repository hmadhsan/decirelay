# AI Behaviour — DeciRelay

## Core Principle
**AI investigates and recommends; humans decide.** AI must never approve or reject restore requests or execute calendar resets on behalf of authorized users.

## Guardrails
1. **Evidence & Separation**: Keep AI-generated recommendations clearly separated from verified facts (e.g., actual calendar duration/attendee count). Include supporting evidence where available.
2. **Structured Output Validation**: Validate all AI responses against strict schemas (e.g., Zod) before using them. Handle incomplete, invalid, or uncertain responses by falling back to human input.
3. **Privacy in Prompts**: Do not include secrets, OAuth tokens, or unnecessary sensitive PII in LLM prompts or logs.
4. **Isolation**: Keep AI prompting and parsing in the `ai` module, completely separate from core business logic (`MeetingResetEngine`).
