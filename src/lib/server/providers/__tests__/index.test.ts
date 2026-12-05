import { complete } from '../index';
import { completeWithGemini } from '../gemini';
import { completeWithGroq } from '../groq';

jest.mock('../gemini', () => ({
  completeWithGemini: jest.fn(),
}));

jest.mock('../groq', () => ({
  completeWithGroq: jest.fn(),
}));

const gemini = completeWithGemini as jest.Mock;
const groq = completeWithGroq as jest.Mock;

describe('provider retry and fallback', () => {
  const originalPrimary = process.env.LLM_PRIMARY;

  beforeEach(() => {
    jest.clearAllMocks();
    process.env.LLM_PRIMARY = 'gemini';
  });

  afterAll(() => {
    if (originalPrimary === undefined) delete process.env.LLM_PRIMARY;
    else process.env.LLM_PRIMARY = originalPrimary;
  });

  it('retries the primary provider once before succeeding', async () => {
    gemini.mockRejectedValueOnce(new Error('500 server error')).mockResolvedValueOnce('primary ok');

    const result = await complete('prompt');

    expect(result).toEqual({ text: 'primary ok', provider: 'gemini' });
    expect(gemini).toHaveBeenCalledTimes(2);
  });

  it('switches to Groq after a 429 rate limit', async () => {
    gemini.mockRejectedValue(new Error('429 rate limit'));
    groq.mockResolvedValue('fallback ok');

    const result = await complete('prompt');

    expect(result).toEqual({ text: 'fallback ok', provider: 'groq' });
    expect(groq).toHaveBeenCalledTimes(1);
  });

  it('throws when both providers fail', async () => {
    gemini.mockRejectedValue(new Error('500'));
    groq.mockRejectedValue(new Error('500'));

    await expect(complete('prompt')).rejects.toThrow();
  });
});
