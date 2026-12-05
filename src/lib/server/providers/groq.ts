import Groq from 'groq-sdk';

const GROQ_API_KEY = process.env.GROQ_API_KEY;
const MODEL_NAME = 'openai/gpt-oss-20b';

if (!GROQ_API_KEY) {
  console.warn('GROQ_API_KEY not set');
}

const groq = GROQ_API_KEY ? new Groq({ apiKey: GROQ_API_KEY }) : null;

export async function completeWithGroq(prompt: string): Promise<string> {
  if (!groq) {
    throw new Error('Groq not configured');
  }
  
  const completion = await groq.chat.completions.create({
    model: MODEL_NAME,
    messages: [{ role: 'user', content: prompt }],
    temperature: 0,
    max_tokens: 400,
    // gpt-oss spends part of the token budget on reasoning; keep it low so
    // the JSON answer fits within 400 tokens.
    reasoning_effort: 'low',
  });
  
  return completion.choices[0]?.message?.content || '';
}