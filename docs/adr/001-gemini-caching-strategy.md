# ADR 001: Gemini API Caching Strategy

## Status
Accepted

## Context
VoteMarg uses Google Gemini to answer voter questions. During peak loads, repeated generic questions (e.g., "What is EVM?", "How do I register?") result in high API costs and potential rate-limiting (429 Too Many Requests).

## Decision
We implemented a dual-layer caching strategy:
1. **Zero-cost Rules Engine**: Intercepts common patterns via strict RegEx before calling the AI.
2. **LRU Cache**: A 100-capacity Least Recently Used (LRU) cache sitting in front of the Gemini API. Identical prompts reuse previous generated outputs.

## Consequences
- **Positive:** Latency is reduced to near-zero for cached hits. Costs are slashed drastically. Rate limit exposure is minimized.
- **Negative:** Memory usage scales linearly with cache capacity; however, bounded at 100 entries, the Node.js memory overhead is negligible (< 10MB).
