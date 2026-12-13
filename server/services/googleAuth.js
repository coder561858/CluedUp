import crypto from 'node:crypto';
import { OAuth2Client } from 'google-auth-library';

const oauthClient = new OAuth2Client();
const SETUP_TOKEN_TTL_MS = 2 * 60 * 60 * 1000; // 2 hours to finish onboarding

export function getGoogleClientId() {
  return process.env.GOOGLE_CLIENT_ID?.trim() || process.env.VITE_GOOGLE_CLIENT_ID?.trim() || '';
}

export function isGoogleAuthConfigured() {
  return Boolean(getGoogleClientId());
}

function getSigningSecret() {
  return (
    process.env.AUTH_SECRET?.trim() ||
    process.env.MONGODB_URI?.trim() ||
    process.env.GEMINI_API_KEY?.trim() ||
    'cluedup-google-setup-secret'
  );
}

/**
 * Verifies a Google Identity Services JWT credential (ID token) using google-auth-library.
 */
export async function verifyGoogleCredential(credential, options = {}) {
  const token = String(credential || '').trim();
  if (!token) {
    const err = new Error('Google ID token credential is required.');
    err.status = 400;
    throw err;
  }

  const clientId = options.clientId ?? getGoogleClientId();
  if (!clientId) {
    const err = new Error(
      'Google Sign-In is not configured yet. Add GOOGLE_CLIENT_ID in server/.env and restart the server.'
    );
    err.status = 503;
    throw err;
  }

  const verifier = options.verifyIdToken
    ? options.verifyIdToken
    : (opts) => oauthClient.verifyIdToken(opts);

  let ticket;
  try {
    ticket = await verifier({
      idToken: token,
      audience: clientId
    });
  } catch (verifyErr) {
    const err = new Error(`Invalid or expired Google Sign-In token: ${verifyErr.message}`);
    err.status = 401;
    throw err;
  }

  const payload = typeof ticket?.getPayload === 'function' ? ticket.getPayload() : ticket;
  if (!payload?.sub || !payload?.email) {
    const err = new Error('Google token did not include required account identity or email.');
    err.status = 401;
    throw err;
  }
  if (payload.email_verified === false) {
    const err = new Error('Your Google account email address is not verified.');
    err.status = 401;
    throw err;
  }

  return {
    googleId: String(payload.sub),
    email: String(payload.email).toLowerCase().trim(),
    name: String(payload.name || '').trim() || String(payload.email).split('@')[0],
    avatarUrl: String(payload.picture || '').trim()
  };
}

/**
 * Signs a short-lived setup token carrying verified Google profile claims during onboarding.
 */
export function createPendingGoogleToken(googleUser) {
  const payload = {
    googleId: googleUser.googleId,
    email: googleUser.email,
    name: googleUser.name,
    avatarUrl: googleUser.avatarUrl || '',
    exp: Date.now() + SETUP_TOKEN_TTL_MS
  };
  const encoded = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const sig = crypto
    .createHmac('sha256', getSigningSecret())
    .update(encoded)
    .digest('base64url');
  return `${encoded}.${sig}`;
}

export function verifyPendingGoogleToken(token) {
  const parts = String(token || '').split('.');
  if (parts.length !== 2) {
    throw new Error('Invalid Google onboarding setup token.');
  }
  const [encoded, providedSig] = parts;
  const expectedSig = crypto
    .createHmac('sha256', getSigningSecret())
    .update(encoded)
    .digest('base64url');

  const providedBuf = Buffer.from(providedSig, 'utf8');
  const expectedBuf = Buffer.from(expectedSig, 'utf8');
  if (providedBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(providedBuf, expectedBuf)) {
    throw new Error('Google onboarding setup token signature is invalid.');
  }

  const payload = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8'));
  if (!payload?.googleId || !payload?.email || !payload?.exp || payload.exp < Date.now()) {
    throw new Error('Google onboarding session expired. Please click Continue with Google again.');
  }
  return payload;
}
