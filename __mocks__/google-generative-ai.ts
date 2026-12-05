class GoogleGenerativeAI {
  private apiKey: string;

  constructor(apiKey: string) {
    this.apiKey = apiKey;
  }

  getGenerativeModel(config: any) {
    return {
      generateContent: async (prompt: string) => {
        return {
          response: {
            text: () => JSON.stringify({
              action: 'hint',
              text: '[Mock] Let me guide you through the first step.',
              misconception: 'none',
            }),
          },
        };
      },
    };
  }
}

export { GoogleGenerativeAI };