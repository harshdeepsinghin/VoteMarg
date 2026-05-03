/**
 * Gemini Prompt Templates
 * All prompts are centralized here for maintainability, auditability, and safety.
 * Every prompt includes guardrails and a "verify with official source" notice.
 */

import { UserProfile } from '../election/stateMachine';
import { RegionInfo } from '../election/regionData';

const GUARDRAIL = `
IMPORTANT INSTRUCTIONS:
- You are a non-partisan civic education assistant, not an official government system.
- Never make promises about legal eligibility or guarantee election outcomes.
- Always recommend the user verify information with their official state election authority.
- Do not express political opinions, endorse candidates, or persuade voters.
- If you don't know a fact, say "I'm not sure — please verify with your state election office."
- Keep your response helpful, factual, and under 200 words unless asked for more detail.
`;

/**
 * Explain a civic/election term in plain language.
 */
export function explainConcept(term: string, simple: boolean): string {
  return `${GUARDRAIL}
A voter asked you to explain this election term: "${term}"
${simple ? 'Explain it as if talking to a 12-year-old. Use simple words, no jargon, and a short real-world analogy.' : 'Explain it clearly for a general adult audience. Be concise and factual.'}
End with: "For official information, visit vote.gov or your state election website."`;
}

/**
 * Personalize guidance based on user profile.
 */
export function personalizeGuidance(profile: UserProfile, region: RegionInfo): string {
  return `${GUARDRAIL}
You are helping a voter in ${region.name}.
Their situation:
- Registered to vote: ${profile.isRegistered ?? 'unknown'}
- First-time voter: ${profile.isFirstTimeVoter ?? 'unknown'}
- Current step: ${profile.state}
- Preferred mode: ${profile.mode}

Give them 2-3 clear, actionable next steps for their situation. 
Use ${profile.mode === 'simple' ? 'very simple language, short sentences, and bullet points' : 'clear but complete language with all relevant details'}.
Reference the official resource at: ${region.officialElectionUrl}`;
}

/**
 * Generate a quiz question about elections.
 */
export function generateQuiz(region: RegionInfo, topic: string): string {
  return `${GUARDRAIL}
Create ONE multiple-choice quiz question to help a voter in ${region.name} learn about ${topic}.
Format exactly as:
QUESTION: [question text]
A) [option]
B) [option]
C) [option]
D) [option]
ANSWER: [letter]
EXPLANATION: [1-2 sentence explanation with the correct answer]

Keep it educational and non-partisan. Focus on process, not politics.`;
}

/**
 * Summarize election info in 30 seconds of reading time (~75 words).
 */
export function summarize30Seconds(region: RegionInfo, profile: UserProfile): string {
  return `${GUARDRAIL}
Create a "30-second summary" (approximately 75 words) of what this voter needs to know right now.
Voter is in: ${region.name}
Status: ${profile.isRegistered ? 'Registered' : 'Not registered'}
Next election: ${region.nextElectionDate}

Focus only on the most critical actions and deadlines. Use plain language.
End with the official resource: ${region.officialElectionUrl}`;
}

/**
 * Answer a freeform question from the voter.
 */
export function answerQuestion(question: string, profile: UserProfile, region: RegionInfo): string {
  return `${GUARDRAIL}
A voter in ${region.name} asked: "${question}"

Context about this voter:
- Registered: ${profile.isRegistered ?? 'unknown'}
- First-time voter: ${profile.isFirstTimeVoter ?? 'unknown'}
- Preferred language: ${profile.language}
- Mode: ${profile.mode}

Answer their question helpfully, factually, and concisely.
${profile.mode === 'simple' ? 'Use very simple language — explain like they are new to voting.' : ''}
Always end with a recommendation to verify at: ${region.officialElectionUrl}

Label your response clearly as: "⚠️ AI-generated guidance — verify with your official election authority."`;
}

/**
 * Translate UI content (simplified approach using Gemini).
 */
export function translateContent(content: string, targetLanguage: string): string {
  return `Translate the following election guidance text into ${targetLanguage}.
Keep the meaning exact. Do not add, remove, or change any factual information.
Preserve any URLs, dates, and proper nouns.

Text to translate:
${content}`;
}
