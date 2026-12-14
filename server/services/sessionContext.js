import { AsyncLocalStorage } from 'node:async_hooks';
import crypto from 'node:crypto';

export const SESSION_COOKIE_NAME = 'cluedup_session';
const sessionAls = new AsyncLocalStorage();

function getSessionSecret() {
  return (
    process.env.AUTH_SECRET?.trim() ||
    process.env.MONGODB_URI?.trim() ||
    process.env.GEMINI_API_KEY?.trim() ||
    'cluedup-session-dev-secret'
  );
}

export function parseCookies(cookieHeader = '') {
  const cookies = {};
  for (const part of String(cookieHeader || '').split(';')) {
    const eqIdx = part.indexOf('=');
    if (eqIdx === -1) continue;
    const key = part.slice(0, eqIdx).trim();
    const val = part.slice(eqIdx + 1).trim();
    if (key) {
      try {
        cookies[key] = decodeURIComponent(val);
      } catch {
        cookies[key] = val;
      }
    }
  }
  return cookies;
}

export function signSessionCookieValue(userId) {
  if (!userId) return 'guest';
  const encoded = Buffer.from(String(userId), 'utf8').toString('base64url');
  const sig = crypto
    .createHmac('sha256', getSessionSecret())
    .update(encoded)
    .digest('base64url');
  return `${encoded}.${sig}`;
}

export function verifySessionCookieValue(rawValue) {
  if (!rawValue || rawValue === 'guest') return null;
  const parts = String(rawValue).split('.');
  if (parts.length !== 2) return null;
  const [encoded, providedSig] = parts;
  const expectedSig = crypto
    .createHmac('sha256', getSessionSecret())
    .update(encoded)
    .digest('base64url');

  const providedBuf = Buffer.from(providedSig, 'utf8');
  const expectedBuf = Buffer.from(expectedSig, 'utf8');
  if (providedBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(providedBuf, expectedBuf)) {
    return null;
  }

  try {
    return Buffer.from(encoded, 'base64url').toString('utf8') || null;
  } catch {
    return null;
  }
}

export function buildSetCookieHeader(userId, req) {
  const value = encodeURIComponent(signSessionCookieValue(userId));
  const isSecure = Boolean(
    req?.secure ||
    req?.headers?.['x-forwarded-proto'] === 'https' ||
    process.env.VERCEL === '1'
  );
  const parts = [
    `${SESSION_COOKIE_NAME}=${value}`,
    'Path=/',
    'HttpOnly',
    'SameSite=Lax',
    `Max-Age=${userId ? 60 * 60 * 24 * 14 : 60 * 60 * 24}`
  ];
  if (isSecure) {
    parts.push('Secure');
  }
  return parts.join('; ');
}

export function createSessionMiddleware() {
  return (req, res, next) => {
    const cookies = parseCookies(req.headers?.cookie || '');
    const hasSessionCookie = Object.prototype.hasOwnProperty.call(cookies, SESSION_COOKIE_NAME);
    const cookieUserId = hasSessionCookie
      ? verifySessionCookieValue(cookies[SESSION_COOKIE_NAME])
      : null;

    const ctx = {
      hasSessionCookie,
      userId: cookieUserId,
      statelessDefaultGuest: Boolean(process.env.VERCEL),
      setUser(nextUserId) {
        ctx.userId = nextUserId || null;
        ctx.hasSessionCookie = true;
        if (!res.headersSent) {
          res.setHeader('Set-Cookie', buildSetCookieHeader(nextUserId, req));
        }
      }
    };

    sessionAls.run(ctx, () => next());
  };
}

export function getSessionContext() {
  return sessionAls.getStore() || null;
}
