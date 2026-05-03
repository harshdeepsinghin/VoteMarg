/**
 * VoteMarg Chat API Route
 * POST /api/chat
 * Rules engine first (no AI cost). Gemini only for freeform queries.
 * Based on Indian Election Commission (ECI) guidelines.
 */

import { NextRequest, NextResponse } from 'next/server';
import { generateResponse } from '@/lib/gemini/client';
import {
  RULES,
  SYSTEM_PROMPT,
  buildContextPrompt,
  buildQuestionPrompt,
  buildExplainPrompt,
  buildSummaryPrompt,
} from '@/lib/gemini/prompts';
import { regionData } from '@/lib/election/regionData';
import { defaultProfile } from '@/lib/election/stateMachine';

export const runtime = 'nodejs';

interface ChatRequest {
  message: string;
  history?: Array<{ role: string; content: string }>;
  profile?: Partial<ReturnType<typeof defaultProfile>>;
  action?: 'question' | 'explain' | 'summary';
  term?: string;
}

function matchRule(message: string): { answer: string; url?: string } | null {
  const lower = message.toLowerCase();
  for (const rule of RULES) {
    if (rule.patterns.some(p => lower.includes(p))) {
      return { answer: rule.answer, url: rule.url };
    }
  }
  return null;
}

export async function POST(req: NextRequest) {
  try {
    const body: ChatRequest = await req.json();
    const { message, profile, action, term } = body;

    if (!message || typeof message !== 'string') {
      return NextResponse.json({ error: 'Missing message' }, { status: 400 });
    }

    if (message.length > 500) {
      return NextResponse.json({ error: 'Message too long (max 500 chars)' }, { status: 400 });
    }

    const clean = message.replace(/<[^>]*>/g, '').trim();
    const userProfile = { ...defaultProfile(), ...profile };
    const region = regionData[userProfile.region ?? 'DEFAULT'] ?? regionData['DEFAULT'];

    // 1. Rules engine — instant, no AI cost
    if (action !== 'explain' && action !== 'summary') {
      const rule = matchRule(clean);
      if (rule) {
        return NextResponse.json({
          message: rule.answer + `\n\n_Verify at [voters.eci.gov.in](https://voters.eci.gov.in) or call ECI helpline **1950**._`,
          isAI: false,
          url: rule.url ?? 'https://eci.gov.in',
        });
      }
    }

    // 2. Build Gemini prompt
    const ctx = buildContextPrompt({
      region: userProfile.region,
      isRegistered: userProfile.isRegistered,
      hasEpicCard: userProfile.hasEpicCard,
      isFirstTimeVoter: userProfile.isFirstTimeVoter,
      constituencyType: userProfile.constituencyType,
    });

    let prompt: string;
    switch (action) {
      case 'explain':
        prompt = buildExplainPrompt(term ?? clean);
        break;
      case 'summary':
        prompt = buildSummaryPrompt(ctx);
        break;
      default:
        prompt = buildQuestionPrompt(clean, ctx);
    }

    const fullPrompt = `${SYSTEM_PROMPT}\n\n${prompt}`;

    // 3. Call Gemini
    const result = await generateResponse(fullPrompt, 'votemarg-session');

    if (result.blocked || result.error) {
      let errorMessage = `I couldn't process that safely. Please visit [eci.gov.in](https://eci.gov.in) or call **1950** for official guidance.`;
      
      if (result.error) {
        if (result.error.includes('429')) {
          errorMessage = `The AI service is currently overwhelmed with requests (Quota Exceeded). Please try the quick links or visit [voters.eci.gov.in](https://voters.eci.gov.in).`;
        } else {
          errorMessage = `AI Service Error: ${result.error}. Please use official ECI resources.`;
        }
      }

      return NextResponse.json({
        message: errorMessage,
        isAI: true,
        url: region.officialElectionUrl,
      });
    }

    return NextResponse.json({
      message: (result.text ?? '') + `\n\n_⚠️ Always verify at [eci.gov.in](https://eci.gov.in) or call ECI helpline **1950**._`,
      isAI: true,
      url: region.officialElectionUrl,
    });

  } catch {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
