/**
 * Chat API Route
 * POST /api/chat
 * Rules engine runs first. Gemini is only called for freeform questions.
 * Rate-limited, output sanitized, AI label enforced.
 */

import { NextRequest, NextResponse } from 'next/server';
import { generateResponse } from '@/lib/gemini/client';
import { answerQuestion, explainConcept, generateQuiz, summarize30Seconds } from '@/lib/gemini/prompts';
import { regionData } from '@/lib/election/regionData';
import { defaultProfile } from '@/lib/election/stateMachine';

export const runtime = 'nodejs';

interface ChatRequest {
  message: string;
  sessionId: string;
  profile?: Partial<typeof defaultProfile extends () => infer R ? R : never>;
  action?: 'question' | 'explain' | 'quiz' | 'summarize';
  term?: string;
}

// Simple rule-based responses (no AI needed)
const RULE_RESPONSES: Record<string, string> = {
  'what is voting': 'Voting is how citizens choose their elected representatives. In the US, you can vote in federal, state, and local elections. 🗳️',
  'when is election day': 'The next major US election is November 3, 2026. Check your state\'s official website for local election dates.',
  'how do i register': 'You can register at vote.gov — it\'s free and takes about 5 minutes. Many states also allow same-day registration at polling places.',
  'what id do i need': 'ID requirements vary by state. Some states require a photo ID; others accept alternatives. Check your state election website for the exact requirements.',
};

function matchRuleResponse(message: string): string | null {
  const lower = message.toLowerCase().trim();
  for (const [key, value] of Object.entries(RULE_RESPONSES)) {
    if (lower.includes(key)) return value;
  }
  return null;
}

export async function POST(req: NextRequest) {
  try {
    const body: ChatRequest = await req.json();
    const { message, sessionId, profile, action, term } = body;

    if (!message || !sessionId) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    // Input validation
    if (message.length > 1000) {
      return NextResponse.json({ error: 'Message too long' }, { status: 400 });
    }

    // Sanitize input
    const cleanMessage = message.replace(/<[^>]*>/g, '').trim();

    // Try rule-based response first (no AI cost)
    const ruleResponse = matchRuleResponse(cleanMessage);
    if (ruleResponse) {
      return NextResponse.json({
        response: ruleResponse,
        isAI: false,
        sourceUrl: 'https://vote.gov',
      });
    }

    // Build context
    const userProfile = { ...defaultProfile(), ...profile };
    const regionCode = userProfile.region ?? 'DEFAULT';
    const region = regionData[regionCode] ?? regionData['DEFAULT'];

    // Build appropriate prompt based on action
    let prompt: string;
    switch (action) {
      case 'explain':
        prompt = explainConcept(term ?? cleanMessage, userProfile.mode === 'simple');
        break;
      case 'quiz':
        prompt = generateQuiz(region, cleanMessage);
        break;
      case 'summarize':
        prompt = summarize30Seconds(region, userProfile);
        break;
      default:
        prompt = answerQuestion(cleanMessage, userProfile, region);
    }

    // Call Gemini
    const result = await generateResponse(prompt, sessionId);

    if (result.blocked) {
      return NextResponse.json({
        response: result.error ?? "I couldn't process that safely. Please rephrase your question.",
        isAI: true,
        blocked: true,
        sourceUrl: region.officialElectionUrl,
      });
    }

    if (result.error) {
      return NextResponse.json({
        response: `I'm having trouble right now. Please visit ${region.officialElectionUrl} for official information.`,
        isAI: false,
        error: true,
        sourceUrl: region.officialElectionUrl,
      });
    }

    return NextResponse.json({
      response: result.text,
      isAI: true,
      sourceUrl: region.officialElectionUrl,
    });
  } catch {
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
