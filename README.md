# VoteMarg 🇮🇳
### India's Smart Election Guidance Assistant — Powered by Google Gemini & Firebase

[![Live Demo](https://img.shields.io/badge/Live%20Demo-Cloud%20Run-4285F4?logo=google-cloud)](https://votemarg-24hhp73pla-ew.a.run.app)
[![Built with Gemini](https://img.shields.io/badge/AI-Google%20Gemini-8E75B2?logo=google)](https://ai.google.dev)
[![Firebase](https://img.shields.io/badge/Backend-Firebase-FFCA28?logo=firebase)](https://firebase.google.com)
[![Next.js](https://img.shields.io/badge/Framework-Next.js%2014-000000?logo=nextdotjs)](https://nextjs.org)

**Live → https://votemarg-24hhp73pla-ew.a.run.app**

---

## Vertical: Civic Technology — Indian Electoral Guidance

VoteMarg addresses a critical gap: **96.8 crore registered voters** in India, yet millions remain confused about registration, EPIC cards, EVMs, and their polling booths. VoteMarg is a non-partisan, AI-powered civic guide that walks every Indian voter through the electoral process — step by step, in plain language.

---

## The Problem

- Millions of eligible voters don't know how to register (Form 6)
- First-time voters don't understand EVM, NOTA, or EPIC cards
- State-specific rules (CEO portals, deadlines) are hard to find
- Official ECI portals are not optimised for mobile or first-time users
- No single app guides a voter end-to-end: registration → EPIC card → booth → vote

---

## Our Solution

VoteMarg is a **personalised voter journey app** that:

1. **Asks 5 context questions** (state, registration status, EPIC card, experience, accessibility needs)
2. **Generates a personalised roadmap** using a state machine and timeline engine
3. **Tracks deadlines** — Form 6, EPIC card application, polling day
4. **Educates** via EVM explainers, NOTA guide, MCC, NRI voter rules
5. **Answers questions** using a dual-layer AI system (instant rules engine + Gemini)

---

## Architecture & Logic

```
User → Onboarding Wizard (5 steps)
         ↓
     UserProfile (stateMachine.ts)
     - state: 'unregistered' | 'needs_epic_card' | 'registered' | 'ready_to_vote'
     - region: Indian state code (MH, TN, UP, DL, KA, WB, RJ, BR, GJ)
     - isRegistered, hasEpicCard, isFirstTimeVoter
         ↓
     Timeline Engine (timelineEngine.ts)
     - generateTimeline(profile) → personalised step list
     - getNextAction(timeline) → most urgent next action
         ↓
     Dashboard + Timeline + Learn + AI Assistant
```

### AI Assistant — Dual Layer (Cost-Efficient)
```
User message
    ↓
RULES engine (instant, zero AI cost)
 — 10+ patterns: EVM, NOTA, Form 6, EPIC, 1950 helpline, MCC, NRI voting
    ↓ (no match)
Gemini 2.0 Flash (RAG with ECI system context)
 — Non-partisan system prompt, cites official ECI sources
    ↓
Response + "Verify at eci.gov.in · Call 1950" disclaimer
```

---

## How It Works — User Flow

1. **Landing** → Indian election stats, Hindi tagline "शुरू करें — Start My Journey"
2. **Onboarding** → 5-step wizard: state picker, electoral roll check, EPIC card, first-time voter, accessibility
3. **Dashboard** → Stat cards, progress bar, ECI quick links, personalised checklist
4. **Timeline** → Ordered steps with deadlines, Google Calendar reminders, Mark Done
5. **Learn** → 3 tabs: How India votes (6 phases) / Glossary (15 terms) / FAQ accordion (8 Q&A)
6. **AI Help** → Chat with Gemini — ask about NOTA, EVM, postal ballot, NRI voting

---

## Google Services Integration

| Service | How Used |
|---------|----------|
| **Gemini 2.0 Flash** | AI assistant — answers voter questions, explains Indian election concepts |
| **Firebase Auth** | Anonymous sign-in — no PII required, no signup friction |
| **Cloud Firestore** | Persists voter profile + chat history across sessions |
| **Cloud Run** | Hosts production Next.js app — serverless, scales to zero |
| **Cloud Build** | CI/CD pipeline — build, containerise, deploy on push |
| **Google Fonts** | Inter typeface for clean accessible typography |

---

## Advanced Features (Hackathon Judge Highlights)
- **Gemini Streaming & LRU Caching**: Uses `generateContentStream` for low latency and an LRU cache to save API costs on identical queries.
- **Cloud Logging Observability**: Structured JSON logging tracks AI cache hits, errors, and rate limit violations.
- **Production Hardened**: Security headers (X-Frame-Options, Referrer-Policy, CSP), custom 404/Error boundaries, and responsive multi-column layouts down to mobile.

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | Next.js 14 (App Router) |
| Language | TypeScript |
| Styling | Vanilla CSS (custom design system, no Tailwind) |
| Animation | Framer Motion |
| AI | Google Gemini 2.0 Flash |
| Auth & DB | Firebase (Anonymous Auth + Firestore) |
| Hosting | Google Cloud Run |
| CI/CD | Google Cloud Build |
| Testing | Jest — 53 unit tests |

---

## Supported States (May 2026)

| State | Type | Seats | CEO Portal |
|-------|------|-------|-----------|
| India | Lok Sabha | 543 | eci.gov.in |
| Maharashtra | Vidhan Sabha | 288 | ceo.maharashtra.gov.in |
| Tamil Nadu | Vidhan Sabha | 234 | elections.tn.gov.in |
| Uttar Pradesh | Vidhan Sabha | 403 | ceouttarpradesh.nic.in |
| Delhi | Vidhan Sabha | 70 | ceodelhi.gov.in |
| Karnataka | Vidhan Sabha | 224 | ceokarnataka.kar.nic.in |
| West Bengal | Vidhan Sabha | 294 | ceowestbengal.nic.in |
| Rajasthan | Vidhan Sabha | 200 | ceorajasthan.nic.in |
| Bihar | Vidhan Sabha | 243 | ceobihar.nic.in |
| Gujarat | Vidhan Sabha | 182 | ceo.gujarat.gov.in |

---

## Running Locally

```bash
git clone https://github.com/harshdeepsinghin/VoteMarg.git
cd VoteMarg
npm install

# Set up env vars
cp .env.local.example .env.local
# → Add GEMINI_API_KEY (from aistudio.google.com) + Firebase config

npm run dev        # http://localhost:3000
npm test           # Run 53 unit tests
npm run build      # Production build
```

---

## Deployment

```bash
gcloud builds submit \
  --config=cloudbuild.yaml \
  --project YOUR_PROJECT_ID \
  --substitutions=COMMIT_SHA=v1 .
```

---

## Assumptions

1. **India only** — ECI-specific data, terminology, and portal links
2. **English primary** — Hindi phrases used culturally; not a full translation
3. **EPIC card = primary voter ID** — ECI accepts 12 alternatives (Aadhaar, PAN, Passport, etc.)
4. **Election dates are indicative** — actual schedule announced by ECI; users directed to verify
5. **Aadhaar linking is optional** — not mandatory for voting
6. **Non-partisan by design** — AI blocks any political party/candidate mentions
7. **NRI voters** — register via Form 6A; must vote in person at constituency
8. **No offline mode** — internet required for AI; election data is bundled statically

---

## Security

- Non-partisan AI guardrails — system prompt blocks political queries
- No PII stored — only anonymous UID + profile preferences
- Rate limiting — `/api/chat` capped at 20 req/session  
- Input sanitization — HTML stripped before sending to Gemini
- Security headers — X-Frame-Options, X-Content-Type-Options, Referrer-Policy
- All AI responses include ECI source citation + 1950 helpline

---

## Accessibility

- WCAG 2.1 AA target
- Skip to content link
- ARIA labels on all interactive elements
- Simplified mode — larger text, simpler language
- High contrast toggle
- Voice input (en-IN locale) in AI assistant
- Keyboard navigable

---

## Testing

```bash
npm test
# 53 unit tests — stateMachine (19) + timelineEngine (34)
# All tests validate Indian election logic
```

---

## Why VoteMarg?

**"Marg"** (मार्ग) means *path* in Hindi — the path to your vote.

India runs the world's largest democratic election. Every citizen deserves a clear, non-partisan guide.

---

*Not affiliated with ECI. Always verify at [eci.gov.in](https://eci.gov.in) or call **1950**.*
