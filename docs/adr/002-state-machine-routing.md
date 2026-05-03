# ADR 002: State Machine User Routing

## Status
Accepted

## Context
Voter journeys are highly conditional. A user who is unregistered has a fundamentally different priority timeline than a user who is registered but lacks an EPIC card.

## Decision
We implemented a strict State Machine inside `lib/election/stateMachine.ts`. The state strictly drives the UI via `timelineEngine.ts`.
Allowed states:
- `unregistered`
- `needs_epic_card`
- `registered`
- `ready_to_vote`

## Consequences
- **Positive:** Deterministic routing. UI renders are highly predictable, leading to a zero-flicker onboarding flow.
- **Negative:** Adding a new edge-case (e.g., NRI voters) requires modifying the rigid state machine rather than just a quick IF statement. This is an acceptable tradeoff for stability.
