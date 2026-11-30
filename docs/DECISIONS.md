# Architectural & Product Decisions (ADRs) — DeciRelay

## ADR-001: Modular Monolith for MVP
- **Decision**: Build as a single modular monolith rather than microservices.
- **Reasoning**: Faster iteration, simpler local development, and atomic database transactions across meetings, restore requests, and audit logs.

## ADR-002: Soft-Pause Before Permanent Purge
- **Decision**: Pause recurring meetings for 14–28 days before purging unrestored ones.
- **Reasoning**: Reduces fear of irreversible data loss and builds trust with team leads.

## ADR-003: Google Calendar First
- **Decision**: Support Google Calendar only for the MVP; defer Outlook/365, Slack, and Linear.
- **Reasoning**: Covers the primary target market (startups) with minimal integration surface.

## ADR-004: 90-Day Auto-Expiry on Restored Meetings
- **Decision**: Every restored meeting automatically expires after 90 days unless re-justified.
- **Reasoning**: Prevents "zombie meetings" from accumulating again after a reset.
