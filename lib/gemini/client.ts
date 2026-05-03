/**
 * Gemini AI Client
 * Wraps @google/generative-ai with retry, rate limiting, and safety guardrails.
 * AI is ONLY called when the rules engine cannot handle the query.
 */

import { GoogleGenerativeAI, HarmBlockThreshold, HarmCategory } from '@google/generative-ai';

const API_KEY = process.env.GEMINI_API_KEY ?? '';
const GEMINI_MODEL = process.env.GEMINI_MODEL ?? 'gemini-2.0-flash';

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

function logEvent(severity: 'INFO' | 'ERROR' | 'WARNING', message: string, payload: any) {
  console.info(JSON.stringify({ severity, message, timestamp: new Date().toISOString(), ...payload }));
}

class LRUCache<K, V> {
  private max: number;
  private cache: Map<K, V>;
  constructor(max = 100) {
    this.max = max;
    this.cache = new Map();
  }
  get(key: K): V | undefined {
    if (!this.cache.has(key)) return undefined;
    const val = this.cache.get(key)!;
    this.cache.delete(key);
    this.cache.set(key, val);
    return val;
  }
  set(key: K, value: V) {
    if (this.cache.has(key)) {
      this.cache.delete(key);
    } else if (this.cache.size >= this.max) {
      this.cache.delete(this.cache.keys().next().value!);
    }
    this.cache.set(key, value);
  }
}
const responseCache = new LRUCache<string, GeminiResponse>(100);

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
  
  // Cleanup old rate limit entries periodically
  if (rateLimiter.size > 1000) {
    for (const [key, val] of rateLimiter.entries()) {
      if (val.every(t => now - t >= RATE_WINDOW)) rateLimiter.delete(key);
    }
  }
  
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
    logEvent('WARNING', 'Rate limit exceeded', { sessionId });
    return {
      text: "I'm receiving too many requests right now. Please wait a moment and try again.",
      blocked: true,
    };
  }

  const cached = responseCache.get(prompt);
  if (cached) {
    logEvent('INFO', 'Cache hit', { sessionId, promptLength: prompt.length });
    return cached;
  }

  try {
    const client = getClient();
    const model = client.getGenerativeModel({
      model: GEMINI_MODEL,
      safetySettings,
      generationConfig: {
        maxOutputTokens: 1024,
        temperature: 0.4,
        topP: 0.8,
      },
    });

    logEvent('INFO', 'Calling Gemini AI', { sessionId, model: GEMINI_MODEL });

    const result = await model.generateContentStream(prompt);
    let fullText = '';
    
    for await (const chunk of result.stream) {
      fullText += chunk.text();
    }
    
    const response = await result.response;

    if (!response.candidates || response.candidates.length === 0) {
      logEvent('WARNING', 'Response blocked by safety filters', { sessionId });
      return { text: '', blocked: true, error: 'Response was blocked by safety filters.' };
    }

    const res: GeminiResponse = { text: sanitizeOutput(fullText), blocked: false };
    responseCache.set(prompt, res);
    logEvent('INFO', 'Gemini AI response complete', { sessionId, length: fullText.length });
    
    return res;
  } catch (err: unknown) {
    if (retries > 0) {
      await delay(500);
      return generateResponse(prompt, sessionId, retries - 1);
    }
    const message = err instanceof Error ? err.message : 'Unknown error';
    logEvent('ERROR', 'Gemini AI Error', { sessionId, error: message });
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
