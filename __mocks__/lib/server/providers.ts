// Manual mock for providers - will be overridden by tests
let mockCompleteImpl: (prompt: string) => Promise<{ text: string; provider: 'gemini' | 'groq' }> = async () => ({
  text: JSON.stringify({
    action: 'hint',
    text: '[Mock] Let me guide you through the first step.',
    misconception: 'none',
  }),
  provider: 'gemini',
});

export const setMockComplete = (impl: typeof mockCompleteImpl) => {
  mockCompleteImpl = impl;
};

export const complete = async (prompt: string) => {
  return mockCompleteImpl(prompt);
};