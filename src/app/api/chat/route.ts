import { NextRequest, NextResponse } from 'next/server';
import { processChatTurn } from '@/lib/server/pipeline';
import { ChatRequest } from '@/lib/schema';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    
    // Validate request structure
    const parsed = ChatRequest.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Invalid request body' },
        { status: 400 }
      );
    }
    
    const { sessionToken, idempotencyKey, message, action } = parsed.data;
    
    // Get client IP for rate limiting
    const clientIp = request.headers.get('x-forwarded-for') || 
                     request.headers.get('x-real-ip') || 
                     'unknown';
    
    const response = await processChatTurn(
      sessionToken,
      idempotencyKey,
      message,
      action,
      clientIp
    );
    
    return NextResponse.json(response);
    
  } catch (error) {
    if (error instanceof Error) {
      if (error.message === 'UNAUTHORIZED') {
        return NextResponse.json(
          { error: 'Invalid or expired session' },
          { status: 401 }
        );
      }
      if (error.message === 'SESSION_FINISHED') {
        return NextResponse.json(
          { error: 'Session already complete' },
          { status: 409 }
        );
      }
      if (error.message === 'CONCURRENT_REQUEST') {
        return NextResponse.json(
          { error: 'Concurrent request detected, please retry', retryAfter: 1 },
          { status: 409 }
        );
      }
      if (error.message === 'RATE_LIMITED') {
        return NextResponse.json(
          { error: 'Rate limit exceeded' },
          { status: 429 }
        );
      }
      if (error.message.startsWith('VALIDATION_ERROR:')) {
        const [, msg, statusStr] = error.message.split(':');
        return NextResponse.json(
          { error: msg },
          { status: parseInt(statusStr) || 400 }
        );
      }
    }
    
    console.error('Chat error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}