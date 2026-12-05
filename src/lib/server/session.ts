import { SignJWT, jwtVerify } from 'jose';
import { SessionTokenPayload, SessionStateSchema, type SessionState } from '@/lib/schema';

const SESSION_SECRET = new TextEncoder().encode(process.env.SESSION_SECRET || 'dev-secret-change-in-production');
const TOKEN_EXPIRY = '60m';

export async function issueToken(state: SessionState): Promise<string> {
  const payload: SessionTokenPayload = {
    ...state,
    exp: Math.floor(Date.now() / 1000) + 60 * 60, // 60 minutes
  };
  return new SignJWT(payload as unknown as Record<string, unknown>)
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime(TOKEN_EXPIRY)
    .sign(SESSION_SECRET);
}

export async function verifyToken(token: string): Promise<SessionState> {
  try {
    const { payload } = await jwtVerify(token, SESSION_SECRET);
    const parsed = SessionStateSchema.safeParse(payload);
    if (!parsed.success) {
      throw new Error('Invalid token payload');
    }
    return parsed.data;
  } catch {
    throw new Error('Invalid or expired token');
  }
}

export function createInitialState(sid: string, packId = 'binary-search'): SessionState {
  return {
    sid,
    packId,
    phase: 'awaiting',
    turn: 0,
    hintsUsed: 0,
    clarificationUsed: false,
    pointers: { low: null, mid: null, high: null },
    foundIndex: null,
    label: null,
    exp: Math.floor(Date.now() / 1000) + 60 * 60,
    history: [],
  };
}