import { NextResponse } from 'next/server';
import { getEnabledPackIds } from '@/lib/packs';

export async function GET() {
  const hasGeminiKey = !!process.env.GEMINI_API_KEY;
  const hasGroqKey = !!process.env.GROQ_API_KEY;
  const hasSessionSecret = !!process.env.SESSION_SECRET;
  const hasKV = !!process.env.KV_REST_API_URL && !!process.env.KV_REST_API_TOKEN;
  
  return NextResponse.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    config: {
      geminiConfigured: hasGeminiKey,
      groqConfigured: hasGroqKey,
      sessionSecretConfigured: hasSessionSecret,
      kvConfigured: hasKV,
      primaryProvider: process.env.LLM_PRIMARY || 'gemini',
      enabledPacks: getEnabledPackIds(),
    },
  });
}