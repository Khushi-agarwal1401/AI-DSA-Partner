// Jest-compatible stand-in for jose (v6 is ESM-only).
// Tokens are tracked by their exact signed value so tampering is detectable,
// which mirrors the signature verification performed by the real library.
const issuedTokens = new Map<string, Record<string, unknown>>();

export class SignJWT {
  protectedHeader: Record<string, unknown> = {};
  private payload: Record<string, unknown>;

  constructor(payload: Record<string, unknown>) {
    this.payload = payload;
  }

  setProtectedHeader(header: Record<string, unknown>) {
    this.protectedHeader = header;
    return this;
  }

  setIssuedAt() {
    return this;
  }

  setExpirationTime(time: string | number) {
    if (typeof time === 'number') {
      this.payload.exp = time;
    }
    return this;
  }

  async sign(_key: unknown): Promise<string> {
    const body = Buffer.from(JSON.stringify(this.payload)).toString('base64url');
    const token = `mock-jwt-token.${body}.${Math.random().toString(36).slice(2)}`;
    issuedTokens.set(token, this.payload);
    return token;
  }
}

export async function jwtVerify(token: string): Promise<{ payload: Record<string, unknown> }> {
  const payload = issuedTokens.get(token);
  if (!payload) {
    throw new Error('Invalid or expired token');
  }

  const exp = payload.exp;
  if (typeof exp === 'number' && exp < Math.floor(Date.now() / 1000)) {
    throw new Error('Invalid or expired token');
  }

  return { payload };
}

export const JWTPayload: Record<string, unknown> = {};
