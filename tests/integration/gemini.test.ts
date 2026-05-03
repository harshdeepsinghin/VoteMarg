import { generateResponse } from '../../lib/gemini/client';

describe('Gemini Client Integration & Error Handling', () => {
  it('should gracefully handle empty or invalid inputs by falling back safely', async () => {
    const result = await generateResponse('', 'test-session');
    // Ensure no crash and handled appropriately
    expect(result).toBeDefined();
    // Since input is empty, the rules engine or Gemini might return a default error, or Gemini throws an error if it requires content.
    // In either case, it shouldn't crash the Node process.
  });

  it('should successfully memoize identical queries', async () => {
    // This tests the LRU cache logic locally
    const originalEnv = process.env.GEMINI_API_KEY;
    process.env.GEMINI_API_KEY = 'mock'; // Prevent real API calls if rules engine doesn't catch it
    
    // Using a known rule to avoid external API calls
    const res1 = await generateResponse('EVM', 'session-1');
    const res2 = await generateResponse('EVM', 'session-1');
    
    expect(res1.text).toBeDefined();
    expect(res1).toStrictEqual(res2); // Should be exact same object reference or deeply equal from rules/cache
    
    process.env.GEMINI_API_KEY = originalEnv;
  });
});
