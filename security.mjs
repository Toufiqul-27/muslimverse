import { createHash, randomBytes, scrypt, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';
import { verify as verifyOTP } from 'otplib';

const derive = promisify(scrypt);
const dummyHash = '00000000000000000000000000000000:' + '0'.repeat(128);
const attempts = new Map();
const adminSeconds = 30 * 60;
const staffSeconds = 8 * 60 * 60;
const memberSeconds = 7 * 24 * 60 * 60;
const adminSecret = process.env.ADMIN_TOTP_SECRET?.trim().toUpperCase();
const secure = process.env.COOKIE_SECURE === '1' || process.env.NODE_ENV === 'production';
let activeHashes = 0;

if (adminSecret && !/^[A-Z2-7]{32}$/.test(adminSecret)) {
  throw new Error('ADMIN_TOTP_SECRET must be a 32-character base32 secret');
}

export const mfaEnabled = Boolean(adminSecret);
export const fail = (status, message, code) => { throw Object.assign(new Error(message), {status, code}); };
export const digest = value => createHash('sha256').update(value).digest('hex');

export function throttle(key, maximum, duration = 60_000) {
  const now = Date.now();
  if (attempts.size >= 5_000) {
    for (const [name, item] of attempts) if (item.until <= now) attempts.delete(name);
    if (attempts.size >= 5_000 && !attempts.has(key)) fail(429, 'Try again later');
  }
  let item = attempts.get(key);
  if (!item || item.until <= now) item = {count: 0, until: now + duration};
  if (++item.count > maximum) fail(429, 'Try again later');
  attempts.set(key, item);
}

async function deriveKey(password, salt) {
  if (activeHashes >= 4) fail(429, 'Try again later');
  activeHashes++;
  try { return await derive(password, salt, 64); }
  finally { activeHashes--; }
}

export async function hashPassword(password) {
  const salt = randomBytes(16).toString('hex');
  return salt + ':' + (await deriveKey(password, salt)).toString('hex');
}

export async function verifyPassword(password, hash = dummyHash) {
  const [salt, key] = hash.split(':');
  const buffer = Buffer.from(key || '', 'hex');
  return buffer.length === 64 && timingSafeEqual(buffer, await deriveKey(password, salt));
}

export function sessionToken(req) {
  const pattern = secure ? /(?:^|;\s*)__Host-mv_session=([a-f0-9]{64})(?:;|$)/ : /(?:^|;\s*)mv_session=([a-f0-9]{64})(?:;|$)/;
  return (req.headers.cookie || '').match(pattern)?.[1];
}

export function cookie(token, seconds) {
  const prefix = secure ? '__Host-' : '';
  return `${prefix}mv_session=${token}; Path=/; HttpOnly; SameSite=Strict; Max-Age=${seconds}${secure ? '; Secure' : ''}`;
}

export async function identify(db, req) {
  const token = sessionToken(req);
  if (!token) return null;
  const now = Date.now();
  const row = await db.prepare(
    'SELECT u.id,u.email,u.role,u.hash,u.passkey_id,s.expires,s.issued_role,s.password_tag,s.mfa FROM sessions s JOIN users u ON u.id=s.user_id WHERE s.token=? AND s.expires>?'
  ).get(digest(token), now);
  if (!row) return null;
  if (row.issued_role !== row.role || row.password_tag !== digest(row.hash)) return null;
  const adminMfaEnrolled = row.role === 'admin' && (mfaEnabled || Boolean(row.passkey_id));
  if (row.role === 'admin' && (Number(row.expires) - now > adminSeconds * 1000 || (adminMfaEnrolled && !row.mfa))) return null;
  const account = {id:row.id, email:row.email, role:row.role};
  if (row.role === 'admin') Object.assign(account, {adminMfaEnrolled, adminSecure:Boolean(row.mfa)});
  return account;
}

export async function issueSession(db, account, priorToken, mfaVerified = false) {
  const token = randomBytes(32).toString('hex');
  const now = Date.now();
  const seconds = account.role === 'admin' ? adminSeconds
    : ['reviewer', 'moderator', 'publisher'].includes(account.role) ? staffSeconds : memberSeconds;
  await db.prepare('DELETE FROM sessions WHERE expires<?').run(now);
  if (priorToken) await db.prepare('DELETE FROM sessions WHERE token=? AND user_id=?').run(digest(priorToken), account.id);
  await db.prepare('INSERT INTO sessions(token,user_id,expires,issued_role,password_tag,mfa) VALUES(?,?,?,?,?,?)')
    .run(digest(token), account.id, now + seconds * 1000, account.role, digest(account.hash), account.role === 'admin' && mfaVerified ? 1 : 0);
  return cookie(token, seconds);
}

export async function requireAdminOTP(db, account, token) {
  if (!mfaEnabled) return;
  if (typeof token !== 'string' || !/^\d{6}$/.test(token)) fail(401, 'Enter your six-digit verification code', 'otp_required');
  const result = await verifyOTP({ secret: adminSecret, token, epochTolerance: [30, 0] });
  if (!result.valid) fail(401, 'Invalid verification code', 'otp_required');
  const update = await db.prepare('UPDATE users SET authenticator_step=? WHERE id=? AND authenticator_step<?')
    .run(result.timeStep, account.id, result.timeStep);
  if (!update.changes) fail(401, 'Wait for a new verification code', 'otp_required');
}

export function requireSameOrigin(req) {
  const origin = req.headers.origin;
  if (req.headers['sec-fetch-site'] === 'cross-site') fail(403, 'Cross-site request blocked');
  if (origin) {
    const expected = process.env.PUBLIC_ORIGIN || `${secure ? 'https' : 'http'}://${req.headers.host}`;
    if (origin !== expected) fail(403, 'Cross-site request blocked');
  }
}

export function clientAddress(req) {
  const appProxy = process.env.RENDER === 'true';
  const forwarded = req.headers['x-forwarded-for'];
  return (appProxy && forwarded && forwarded.split(',').at(-1).trim()) || req.socket.remoteAddress;
}

export function securityHeaders(res) {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'no-referrer');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=(), publickey-credentials-get=(self), publickey-credentials-create=(self)');
  res.setHeader('Content-Security-Policy', "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' blob:; media-src 'self' blob:; connect-src 'self'; base-uri 'none'; form-action 'self'; frame-ancestors 'none'; object-src 'none'");
  if (secure) res.setHeader('Strict-Transport-Security', 'max-age=31536000');
}
