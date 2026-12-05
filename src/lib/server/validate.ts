import { ChatRequest } from '@/lib/schema';

const MAX_MESSAGE_LENGTH = 1000;

// Strip zero-width characters, HTML tags, and normalize
export function sanitizeInput(input: string): string {
  return input
    .normalize('NFKC')
    .replace(/[\u200B-\u200D\uFEFF]/g, '') // Zero-width chars
    .replace(/<[^>]*>/g, '') // HTML tags
    .trim();
}

export function validateChatRequest(body: unknown): { success: true; data: ChatRequest } | { success: false; error: string; status: number } {
  const parsed = ChatRequest.safeParse(body);
  
  if (!parsed.success) {
    return { success: false, error: 'Invalid request body', status: 400 };
  }
  
  const { message } = parsed.data;
  
  if (message.length > MAX_MESSAGE_LENGTH) {
    return { success: false, error: `Message exceeds ${MAX_MESSAGE_LENGTH} characters`, status: 400 };
  }
  
  const sanitized = sanitizeInput(message);
  
  return { 
    success: true, 
    data: { ...parsed.data, message: sanitized } 
  };
}