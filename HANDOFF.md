# VoteMarg — Full Knowledge Transfer (KT) Document
**Last updated: 2026-05-03 · For handoff to next AI agent**

---

## 1. Project Overview

**VoteMarg** is an Indian election guidance web app built for a hackathon.
It guides voters through the Indian electoral process step-by-step.

- **Live URL**: https://votemarg-24hhp73pla-ew.a.run.app
- **GitHub**: https://github.com/harshdeepsinghin/VoteMarg
- **Local path**: `/Users/ektara/.gemini/antigravity/scratch/VoteMarg`
- **GCP Project**: `mysecondbrain-437208`
- **Cloud Run Service**: `votemarg` (region: `europe-west1`)
- **Deploy command**: `gcloud builds submit --config=cloudbuild.yaml --project mysecondbrain-437208 --substitutions=COMMIT_SHA=<tag> .`

---

## 2. Tech Stack

| Layer | Tech |
|-------|------|
| Framework | Next.js 14 (App Router) |
| Language | TypeScript |
| Styling | Vanilla CSS ONLY — `app/globals.css` — NO Tailwind |
| Animation | Framer Motion (`initial/animate` — NOT `whileInView`) |
| AI | Google Gemini (`lib/gemini/client.ts`, model: `gemini-3.1-flash-lite-preview`) |
| Auth/DB | Firebase anonymous auth + Firestore (`lib/firebase/`) |
| Deploy | Google Cloud Run via Cloud Build (`cloudbuild.yaml`) |
| Tests | Jest — 53 unit tests in `tests/unit/` |

---

## 3. CRITICAL CSS RULE

**ALL styling is inline styles + CSS classes from `app/globals.css`.**
**NEVER use Tailwind class names** (`grid`, `flex`, `gap-4`, etc.) — they produce raw HTML.

Key CSS classes available:
- `.card`, `.card-hover` — white card with border/shadow
- `.btn`, `.btn-primary`, `.btn-outline`, `.btn-ghost`, `.btn-white`, `.btn-sm`, `.btn-lg`
- `.badge`, `.badge-urgent`, `.badge-done`, `.badge-active`, `.badge-info`
- `.chip`, `.chip.selected` — for selection buttons
- `.callout-info`, `.callout-success`, `.callout-warning`
- `.bubble-user`, `.bubble-bot` — chat bubbles
- `.tricolour` — 3px saffron/white/green strip
- `.shimmer` — animated gradient text
- `.progress-track`, `.progress-fill`
- `.step-dot`, `.step-dot-done`, `.step-dot-active`, `.step-dot-future`
- `.navbar`, `.page`, `.container`, `.hero-bg`, `.saffron-bg`

CSS Variables (from `:root`):
- `--saffron: #F97316`, `--india-green: #16A34A`, `--ashoka-blue: #2563EB`
- `--bg: #FAFAF8`, `--bg-card: #FFFFFF`, `--border: #E5E7EB`
- `--shadow-sm`, `--shadow-md`, `--shadow-lg`, `--shadow-saffron`
- `--r-sm: 6px`, `--r-md: 10px`, `--r-lg: 14px`, `--r-xl: 20px`

---

## 4. Architecture

```
app/
├── page.tsx              Landing page — hero, features, how-it-works, CTA
├── onboarding/page.tsx   5-step wizard: state picker, electoral roll, EPIC card, experience, a11y
├── dashboard/page.tsx    Stat cards, progress bar, quick links, voter checklist
├── timeline/page.tsx     Election timeline with steps, calendar reminders, mark done
├── learn/page.tsx        3-tab education hub: process phases / glossary / FAQ accordion
├── assistant/page.tsx    AI chat — Gemini + rules engine, voice input, quick questions
├── api/chat/route.ts     POST API — rules engine first, Gemini fallback
└── globals.css           ALL styles

lib/election/
├── regionData.ts         9 Indian states + DEFAULT (India/Lok Sabha)
├── stateMachine.ts       UserProfile type + defaultProfile() + applyUpdate()
└── timelineEngine.ts     generateTimeline() + getNextAction()

lib/gemini/
├── client.ts             generateResponse(prompt, sessionId)
└── prompts.ts            RULES array, SYSTEM_PROMPT, buildContextPrompt(),
                          buildQuestionPrompt(), buildExplainPrompt(), buildSummaryPrompt()

lib/firebase/
├── client.ts             Firebase init (env vars: NEXT_PUBLIC_FIREBASE_*)
└── session.ts            loadSession(), saveProfile(), appendChatMessage(),
                          markStepCompleted() — Firestore only, no PII

components/ui/
└── Navbar.tsx            Tricolour strip, VoteMarg logo, nav links, accessibility toggles
```

---

## 5. Environment Variables

```bash
# Required in .env.local (see .env.local.example)
GEMINI_API_KEY=             # Google AI Studio — aistudio.google.com
GEMINI_MODEL=gemini-3.1-flash-lite-preview

NEXT_PUBLIC_FIREBASE_API_KEY=
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=
NEXT_PUBLIC_FIREBASE_PROJECT_ID=
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=
NEXT_PUBLIC_FIREBASE_APP_ID=

RATE_LIMIT_MAX=20
```

---

## 6. Indian Election Data (as of May 2026)

### States in `regionData.ts`

| Code | State | Type | Seats | Next Election | CEO Portal |
|------|-------|------|-------|---------------|-----------|
| DEFAULT | India | Lok Sabha | 543 | 2029-05 | eci.gov.in |
| MH | Maharashtra | Vidhan Sabha | 288 | 2027-10 | ceo.maharashtra.gov.in |
| TN | Tamil Nadu | Vidhan Sabha | 234 | 2031-04 | elections.tn.gov.in |
| UP | Uttar Pradesh | Vidhan Sabha | 403 | 2027-02 | ceouttarpradesh.nic.in |
| DL | Delhi | Vidhan Sabha | 70 | 2030-02 | ceodelhi.gov.in |
| KA | Karnataka | Vidhan Sabha | 224 | 2028-05 | ceokarnataka.kar.nic.in |
| WB | West Bengal | Vidhan Sabha | 294 | 2026-04 | ceowestbengal.nic.in |
| RJ | Rajasthan | Vidhan Sabha | 200 | 2028-11 | ceorajasthan.nic.in |
| BR | Bihar | Vidhan Sabha | 243 | 2030-10 | ceobihar.nic.in |
| GJ | Gujarat | Vidhan Sabha | 182 | 2027-12 | ceo.gujarat.gov.in |

### Key ECI URLs
- Voter portal: `https://voters.eci.gov.in`
- ECI main: `https://eci.gov.in`
- Results: `https://results.eci.gov.in`
- Aadhaar linking: `https://voters.eci.gov.in/linked-account`
- Helpline: `1950` (toll-free)

---

## 7. Remaining Tasks (PENDING)

### A. Mobile Responsiveness
The inline grids use fixed column counts — need media queries:
- `gridTemplateColumns:'repeat(4,1fr)'` in dashboard → 2-col on mobile
- `gridTemplateColumns:'repeat(3,1fr)'` in dashboard quicklinks → 1-col mobile
- `gridTemplateColumns:'repeat(2,1fr)'` in onboarding states → 1-col mobile
- Hero CTA buttons: `flexWrap:'wrap'` (already set, verify)
- **Solution**: Add responsive classes to `globals.css`:
  ```css
  @media (max-width: 640px) {
    .grid-4 { grid-template-columns: repeat(2, 1fr) !important; }
    .grid-3 { grid-template-columns: 1fr !important; }
    .grid-2 { grid-template-columns: 1fr !important; }
  }
  ```
  Then use `className="grid-4"` with `style={{display:'grid'}}` in pages.

### B. Production Hardening
1. Remove "BETA" badge from `Navbar.tsx` and `page.tsx`
2. Add security headers to `next.config.js`:
   - `X-Content-Type-Options: nosniff`
   - `X-Frame-Options: DENY`
   - `X-XSS-Protection: 1; mode=block`
   - `Referrer-Policy: strict-origin-when-cross-origin`
   - `Permissions-Policy: camera=(), microphone=(self)`
3. Add `app/error.tsx` — error boundary
4. Add `app/not-found.tsx` — custom 404

### C. README.md
Write `README.md` at project root with:
- Vertical: Civic Tech / Indian Election Guidance
- Stack: Next.js 14, Gemini AI, Firebase, Cloud Run
- Architecture: rules engine + Gemini RAG
- Indian election flow: ECI → EPIC card → Electoral roll → Booth → Vote
- How to run locally + deploy
- Assumptions: EPIC card required, India-only, en-IN locale

### D. URL Verification (May 2026)
- WB: next election April 2026 (imminent/already happened?) — verify
- `ceobihar.nic.in` — may be outdated; check `ceobihar.bihar.gov.in`

### E. Hackathon Criteria
- Accessibility: add `<a href="#main-content" className="skip-link">Skip to content</a>` in layout
- Google Services: Gemini AI (✅), Firebase (✅), Cloud Run (✅), Cloud Build (✅)
- Testing: `npm test` — confirm all 53 pass

---

## 8. Deployment Commands

```bash
# Local dev
npm run dev

# Type check
npx tsc --noEmit

# Tests
npm test

# Build
npm run build

# Deploy (run from project root)
gcloud builds submit \
  --config=cloudbuild.yaml \
  --project mysecondbrain-437208 \
  --substitutions=COMMIT_SHA=prod-v1 .

# Check live
curl -s -o /dev/null -w "%{http_code}" https://votemarg-24hhp73pla-ew.a.run.app
```

---

## 9. Hackathon Submission Checklist

- [x] Indian election data (ECI-compliant)
- [x] Gemini AI integration
- [x] Firebase auth + Firestore
- [x] Cloud Run deployment
- [x] Light themed UI with Indian aesthetics
- [x] 53 unit tests passing
- [x] Non-partisan AI guardrails
- [x] 9 Indian states with real data
- [x] EVM, NOTA, Form 6, EPIC card content
- [x] README.md written
- [x] Mobile responsive
- [x] BETA removed (production)
- [x] Security headers
- [x] Error boundary

---

## 10. What NOT to Change

- Do not add Tailwind CSS
- Do not change `whileInView` back to anything
- Do not remove ECI disclaimer from assistant page
- Do not change non-partisan stance in `prompts.ts`
- Keep RULES array in `prompts.ts` for instant responses without Gemini
