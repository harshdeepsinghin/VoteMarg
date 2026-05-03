/**
 * Gemini AI Client
 * Wraps @google/generative-ai with retry, rate limiting, and safety guardrails.
 * AI is ONLY called when the rules engine cannot handle the query.
 */

import { GoogleGenerativeAI, HarmBlockThreshold, HarmCategory } from '@google/generative-ai';

const API_KEY = process.env.GEMINI_API_KEY ?? '';

let _client: GoogleGenerativeAI | null = null;

function getClient(): GoogleGenerativeAI {
  if (!_client) {
    if (!API_KEY) throw new Error('GEMINI_API_KEY is not configured');
    _client = new GoogleGenerativeAI(API_KEY);
  }
  return _client;
}

const safetySettings = [
  { category: HarmCategory.HARM_CATEGORY_HATE_SPEECH, threshold: HarmBlockThreshold.BLOCK_MEDIUM_AND_ABOVE },
  { category: HarmCategory.HARM_CATEGORY_DANGEROUS_CONTENT, threshold: HarmBlockThreshold.BLOCK_MEDIUM_AND_ABOVE },
  { category: HarmCategory.HARM_CATEGORY_HARASSMENT, threshold: HarmBlockThreshold.BLOCK_MEDIUM_AND_ABOVE },
  { category: HarmCategory.HARM_CATEGORY_SEXUALLY_EXPLICIT, threshold: HarmBlockThreshold.BLOCK_MEDIUM_AND_ABOVE },
];

// Simple in-memory rate limiter (per server instance)
const rateLimiter = new Map<string, number[]>();
const RATE_LIMIT = 20;   // max calls per window
const RATE_WINDOW = 60000; // 1 minute in ms

function checkRateLimit(sessionId: string): boolean {
  const now = Date.now();
  const calls = rateLimiter.get(sessionId) ?? [];
  const recent = calls.filter(t => now - t < RATE_WINDOW);
  if (recent.length >= RATE_LIMIT) return false;
  recent.push(now);
  rateLimiter.set(sessionId, recent);
  return true;
}

export interface GeminiResponse {
  text: string;
  blocked: boolean;
  error?: string;
}

/**
 * Generate a response from Gemini with retry logic and safety guardrails.
 */
export async function generateResponse(
  prompt: string,
  sessionId: string,
  retries = 2
): Promise<GeminiResponse> {
  if (!checkRateLimit(sessionId)) {
    return {
      text: "I'm receiving too many requests right now. Please wait a moment and try again.",
      blocked: true,
    };
  }

  try {
    const client = getClient();
    const model = client.getGenerativeModel({
      model: 'gemini-1.5-flash',
      safetySettings,
      generationConfig: {
        maxOutputTokens: 1024,
        temperature: 0.4,
        topP: 0.8,
      },
    });

    const result = await model.generateContent(prompt);
    const response = result.response;

    if (!response.candidates || response.candidates.length === 0) {
      return { text: '', blocked: true, error: 'Response was blocked by safety filters.' };
    }

    const text = response.text();
    return { text: sanitizeOutput(text), blocked: false };
  } catch (err: unknown) {
    if (retries > 0) {
      await delay(500);
      return generateResponse(prompt, sessionId, retries - 1);
    }
    const message = err instanceof Error ? err.message : 'Unknown error';
    return { text: '', blocked: false, error: message };
  }
}

/**
 * Sanitize AI output before displaying to user.
 * Removes any hallucinated official-sounding guarantees.
 */
function sanitizeOutput(text: string): string {
  // Remove any absolute legal guarantees
  return text
    .replace(/guaranteed by law/gi, 'generally required by law')
    .replace(/you must|you are required/gi, 'you may need to')
    .trim();
}

function delay(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}
