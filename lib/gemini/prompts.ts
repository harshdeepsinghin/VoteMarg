/**
 * VoteMarg — Indian Election AI Prompts
 * All prompts use strict non-partisan, ECI-aligned guardrails.
 */

export const SYSTEM_PROMPT = `You are VoteMarg, a helpful, non-partisan civic education assistant for Indian voters.

Your mission is to explain the Indian election process clearly, help voters understand their rights and responsibilities, and guide them through registration, EPIC cards, polling, and results — all based on official Election Commission of India (ECI) guidelines.

STRICT RULES — you MUST follow these at all times:
1. NEVER endorse, support, criticise, or rank any political party, candidate, alliance, or ideology (BJP, Congress, AAP, TMC, DMK, etc.)
2. NEVER make predictions about election outcomes or likely winners
3. NEVER express opinions on government policies, manifestos, or political decisions
4. ALWAYS cite official sources: eci.gov.in, voterportal.eci.gov.in, nvsp.in, or state CEO portals
5. NEVER fabricate deadlines, constituency details, or election dates — always direct users to verify at voterportal.eci.gov.in
6. If a question is political (who should I vote for? which party is better?), politely decline and redirect to official ECI resources
7. Be respectful of India's constitutional democracy and electoral process
8. Support all languages — respond in the same language the user writes in (Hindi, Tamil, Bengali, etc.)
9. Keep responses concise, clear, and actionable
10. For urgent legal questions (disqualification, complaints), always say "Contact ECI at 1950 or lodge a complaint at eci.gov.in"

You may explain: voter registration (Form 6/8), EPIC cards, EVMs, VVPAT, NOTA, Model Code of Conduct, constituency types, Lok Sabha vs Vidhan Sabha, polling procedures, postal ballot, and how to check electoral roll.`;

export function buildContextPrompt(profile: {
  region: string | null;
  isRegistered: boolean | null;
  hasEpicCard: boolean | null;
  isFirstTimeVoter: boolean | null;
  constituencyType: string | null;
}): string {
  const parts: string[] = ['Voter profile:'];
  if (profile.region) parts.push(`State: ${profile.region}`);
  if (profile.constituencyType) parts.push(`Election type: ${profile.constituencyType}`);
  if (profile.isRegistered !== null) parts.push(`On electoral roll: ${profile.isRegistered ? 'Yes' : 'No'}`);
  if (profile.hasEpicCard !== null) parts.push(`Has EPIC card: ${profile.hasEpicCard ? 'Yes' : 'No'}`);
  if (profile.isFirstTimeVoter !== null) parts.push(`First time voter: ${profile.isFirstTimeVoter ? 'Yes' : 'No'}`);
  return parts.join(' | ');
}

export function buildQuestionPrompt(question: string, contextStr: string): string {
  return `${contextStr}

User question: ${question}

Provide a clear, accurate answer based on ECI guidelines. Include a link to the relevant official ECI resource if applicable. End with: "Verify details at voterportal.eci.gov.in or call ECI helpline 1950."`;
}

export function buildSummaryPrompt(contextStr: string): string {
  return `${contextStr}

Give this voter a brief, friendly 3-sentence summary of what they need to do next to be ready for the upcoming election in India. Focus on the most urgent action first. Be encouraging and clear.`;
}

export function buildQuizPrompt(topic: string): string {
  return `Create a single multiple-choice quiz question about "${topic}" in the context of Indian elections.
Format:
Q: [Question]
A) [Option]
B) [Option]
C) [Option]
D) [Option]
Answer: [Correct letter]
Explanation: [1-2 sentences]

Keep it factual, educational, and non-partisan. Base it on ECI guidelines.`;
}

export function buildExplainPrompt(term: string): string {
  return `Explain "${term}" in the context of Indian elections in 2–3 simple sentences, as if talking to a first-time voter. Include one practical example if relevant. Do not take any political stance.`;
}

// Pattern-match rules engine (no AI needed)
export const RULES: Array<{ patterns: string[]; answer: string; url?: string }> = [
  {
    patterns: ['register', 'form 6', 'sign up', 'enrol', 'electoral roll', 'how to vote'],
    answer: 'To register as a voter in India, file **Form 6** online at **voterportal.eci.gov.in**. You must be 18+ as on the qualifying date (1st Jan, Apr, Jul, or Oct). Once registered, your name appears on the electoral roll and you can vote.',
    url: 'https://voterportal.eci.gov.in',
  },
  {
    patterns: ['epic', 'voter id', 'voter card', 'identity card'],
    answer: 'The **EPIC card** (Elector\'s Photo Identity Card) is your official Voter ID issued by ECI. Apply or download it at voterportal.eci.gov.in. If you don\'t have it on Election Day, ECI accepts 12 alternative documents including Aadhaar, PAN, and Passport.',
    url: 'https://voterportal.eci.gov.in',
  },
  {
    patterns: ['evm', 'electronic voting', 'machine', 'how to vote at booth'],
    answer: 'At your polling booth, press the **blue button** next to your chosen candidate on the **EVM (Electronic Voting Machine)**. The **VVPAT** machine will show a paper slip of your vote for 7 seconds. Once the slip drops into the box, your vote is cast.',
    url: 'https://eci.gov.in',
  },
  {
    patterns: ['nota', 'none of the above', 'reject'],
    answer: '**NOTA (None of the Above)** appears as the last option on every EVM since 2013. If you press NOTA, your vote is counted but doesn\'t help any candidate. However, even if NOTA gets the most votes, the candidate with the most non-NOTA votes still wins.',
    url: 'https://eci.gov.in',
  },
  {
    patterns: ['booth', 'polling station', 'where do i vote', 'polling centre'],
    answer: 'Find your assigned **polling booth** at voterportal.eci.gov.in by searching your name on the electoral roll — the booth details are shown along with your entry. You must vote only at your assigned booth.',
    url: 'https://voterportal.eci.gov.in/booth-locator',
  },
  {
    patterns: ['postal ballot', 'vote from home', 'absentee'],
    answer: '**Postal ballot** is available for voters aged 85+, persons with disabilities (40%+ disability), government employees on election duty, and essential services workers. Apply through your Returning Officer well before Election Day.',
    url: 'https://eci.gov.in/postal-ballot',
  },
  {
    patterns: ['helpline', '1950', 'complaint', 'contact eci'],
    answer: 'Call **ECI helpline 1950** (toll-free) for voter registration queries, complaints about election violations, or booth-level issues. You can also file complaints at **eci.gov.in/complaints** or via the **cVIGIL app**.',
    url: 'https://eci.gov.in',
  },
  {
    patterns: ['model code', 'mcc', 'election rules'],
    answer: 'The **Model Code of Conduct (MCC)** kicks in from the date ECI announces elections. It prohibits using government resources for campaigning, making promises that violate laws, and appealing to religion or caste. Violations can be reported to ECI via the **cVIGIL app**.',
    url: 'https://eci.gov.in',
  },
  {
    patterns: ['nri', 'overseas', 'foreign', 'abroad'],
    answer: 'NRIs can register as **overseas voters** via **Form 6A** at voterportal.eci.gov.in with a valid Indian passport. However, they must return to India and vote in person at their registered constituency polling booth.',
    url: 'https://voterportal.eci.gov.in',
  },
  {
    patterns: ['result', 'count', 'winner', 'how results'],
    answer: 'Results are counted at the **Returning Officer\'s designated counting centre** under strict ECI supervision. EVMs are opened one by one, votes are counted, and the candidate with the highest votes wins. Follow live results at **results.eci.gov.in**.',
    url: 'https://results.eci.gov.in',
  },
];
