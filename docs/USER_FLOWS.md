# User Flows — DeciRelay

## Flow 1: Async Team Update (Capability A)
1. Team lead creates an async update request (e.g., "Weekly status check-in") with questions for participants.
2. Participants receive the request and submit their updates in their own time via the dashboard (or Slack).
3. AI reviews submissions, identifies missing information, and posts follow-up questions.
4. AI generates a summary of all updates.
5. Team lead and members review the summary without attending a meeting.
6. If a blocker is reported in an update, Flow 2 starts.

## Flow 2: Blocker and Decision Resolution (Capability B)
1. A team member reports a blocker with context and priority.
2. AI investigates: gathers context, identifies missing info, suggests follow-up questions.
3. AI identifies the person who needs to make a decision and prepares a decision request (context, options, recommendation).
4. The decision-maker receives the request and approves, rejects, or requests more information.
5. On approval, DeciRelay assigns a next action with an owner and deadline.
6. The action is tracked until verified complete.
7. The blocker is marked resolved only after the follow-up action is verified.

## Flow 3: Meeting Intelligence (Capability C)
1. System scans recurring meetings and scores each by async-replaceability.
2. Meeting intelligence dashboard shows: meetings to replace, shorten, or keep; estimated time saved.
3. Team lead reviews recommendations and approves or rejects each (human approval required).
4. Approved replacements trigger async update requests (Flow 1).
5. Time saved is tracked and displayed on the dashboard.

## Flow 4: Slack Integration (Capability: Integrations)
1. Team lead connects Slack workspace via OAuth.
2. Async update requests and decision requests are delivered to Slack.
3. Team members respond in Slack; responses are recorded in DeciRelay.
4. Notifications sent for pending decisions and resolved blockers.
