# VoteMarg — Smart Election Guidance Assistant

> A civic AI companion that builds your personalized voting journey — powered by Google Gemini, Firebase, and deployed on Cloud Run.

[![Built with Next.js](https://img.shields.io/badge/Next.js-14-black?logo=next.js)](https://nextjs.org)
[![Firebase](https://img.shields.io/badge/Firebase-Firestore%20%2B%20Auth-orange?logo=firebase)](https://firebase.google.com)
[![Gemini AI](https://img.shields.io/badge/Gemini-1.5%20Flash-blue?logo=google)](https://ai.google.dev)
[![Cloud Run](https://img.shields.io/badge/Deploy-Cloud%20Run-4285F4?logo=google-cloud)](https://cloud.run)

---

## What is VoteMarg?

VoteMarg is a non-partisan civic education assistant that:

- **Personalizes** the voting journey based on state, registration status, and experience
- **Tracks** deadlines with an interactive timeline and Google Calendar integration
- **Explains** election concepts in plain language (or "explain like I'm 12" mode)
- **Answers** questions via an AI chat powered by Google Gemini
- **Guides** first-time voters step-by-step from registration to post-vote confirmation

---

## Features

| Feature | Description |
|---------|-------------|
| 🗺️ Personalized Roadmap | State machine generates a custom step-by-step path |
| ⏱️ Visual Timeline | Deadline tracker with urgency indicators |
| 🤖 AI Chat Assistant | Gemini-powered Q&A with safety guardrails |
| 📅 Calendar Integration | Google Calendar reminders for deadlines |
| 🌐 50 States | Election rules for all US states |
| ♿ Accessibility | High contrast, simplified mode, voice input, ARIA |
| 🔒 Responsible AI | AI labels, official source links, rate limiting |
| 🔥 Firebase Sessions | Anonymous auth, progress persistence |

---

## Tech Stack

- **Frontend**: Next.js 14 (App Router), TypeScript, Tailwind CSS, Framer Motion
- **AI**: Google Gemini 1.5 Flash
- **Backend**: Next.js API Routes (serverless)
- **Database**: Firebase Firestore
- **Auth**: Firebase Anonymous Auth
- **Deploy**: Google Cloud Run
- **Testing**: Jest (unit), Playwright (E2E)

---

## Getting Started

### Prerequisites

- Node.js 18+
- A Firebase project ([create one](https://console.firebase.google.com))
- A Gemini API key ([get one](https://ai.google.dev))

### 1. Clone & Install

```bash
git clone https://github.com/harshdeepsinghin/VoteMarg.git
cd VoteMarg
npm install
```

### 2. Configure Environment

```bash
cp .env.local.example .env.local
```

Fill in your values in `.env.local`:

```env
# Gemini AI
GEMINI_API_KEY=your_gemini_api_key

# Firebase (client-side)
NEXT_PUBLIC_FIREBASE_API_KEY=...
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=...
NEXT_PUBLIC_FIREBASE_PROJECT_ID=...
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=...
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=...
NEXT_PUBLIC_FIREBASE_APP_ID=...
```

### 3. Run Locally

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

---

## Testing

```bash
# Unit tests
npm test

# Unit tests with coverage
npm run test:coverage

# E2E tests (requires running dev server)
npx playwright test

# Run specific test file
npx jest tests/unit/stateMachine.test.ts
```

---

## Architecture

```
lib/election/       # Rules engine (deterministic, no AI)
  stateMachine.ts   # Voter state transitions
  timelineEngine.ts # Personalized deadline computation
  regionData.ts     # US state election rules

lib/gemini/         # AI layer (called only when needed)
  client.ts         # Gemini client with rate limiting
  prompts.ts        # Centralized, safe prompt templates

lib/firebase/       # Session management
  client.ts         # Firebase initialization
  session.ts        # Auth + Firestore CRUD

app/api/chat/       # Chat API (rules-first, then AI)
tests/unit/         # Jest unit tests
tests/e2e/          # Playwright E2E tests
```

### State Machine States

```
new_user → onboarding → registered → ready_to_vote → post_voting_info
                     ↘ unregistered
                     ↘ needs_help_documents
                     ↘ needs_deadlines
```

---

## Deployment (Cloud Run)

### Build & Deploy

```bash
# Authenticate
gcloud auth login
gcloud config set project YOUR_PROJECT_ID

# Enable required services
gcloud services enable run.googleapis.com cloudbuild.googleapis.com secretmanager.googleapis.com

# Store secrets
echo -n "your_gemini_key" | gcloud secrets create GEMINI_API_KEY --data-file=-

# Deploy
gcloud run deploy votemarg \
  --source . \
  --region europe-west1 \
  --allow-unauthenticated \
  --set-secrets=GEMINI_API_KEY=GEMINI_API_KEY:latest
```

---

## Security

- ✅ No sensitive PII stored — anonymous auth only
- ✅ AI outputs sanitized before display
- ✅ Rate limiting on all AI endpoints (20 req/min per session)
- ✅ Input validation and length limits on all API routes
- ✅ All environment variables in Secret Manager (never committed)
- ✅ Non-partisan guardrails in all Gemini prompts
- ✅ Official source links on all AI responses
- ✅ "Verify with official authority" notice on critical info

---

## Responsible AI

VoteMarg is built with responsible AI principles:

- All AI-generated responses are clearly labeled with ⚠️
- Every response includes a link to the official state election website
- Gemini prompts include explicit non-partisan, non-persuasive guardrails
- Factual hallucinations are mitigated by rules-first logic

---

## License

MIT — free for civic use.

---

*VoteMarg is not affiliated with any government, political party, or campaign organization.*
