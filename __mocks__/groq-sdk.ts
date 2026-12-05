class Groq {
  chat: any;

  constructor() {
    this.chat = {
      completions: {
        create: async (params: any) => {
          return {
            choices: [{
              message: {
                content: JSON.stringify({
                  action: 'hint',
                  text: '[Mock] Let me guide you through the first step.',
                  misconception: 'none',
                }),
              },
            }],
          };
        },
      },
    };
  }
}

export default Groq;