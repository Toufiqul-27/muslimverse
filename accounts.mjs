import { randomBytes } from 'node:crypto';
import { digest, fail, hashPassword, throttle } from './security.mjs';

const memberDomain = '@members.muslimverse.invalid';
export const publicSignup = process.env.PUBLIC_SIGNUP === '1'
  || (process.env.NODE_ENV === 'production' && process.env.PUBLIC_SIGNUP !== '0');
export const isMemberLogin = value => typeof value === 'string' && value.endsWith(memberDomain);

function usernameOf(value) {
  const username = typeof value === 'string' ? value.trim().toLowerCase() : '';
  if (!/^[a-z][a-z0-9_-]{2,23}$/.test(username)) fail(400, 'Use 3–24 English letters, digits, dashes or underscores, starting with a letter');
  return username;
}

export const memberLogin = value => usernameOf(value) + memberDomain;
export function loginLabel(account) {
  if (isMemberLogin(account.email)) return {username: account.email.slice(0, -memberDomain.length), email: null};
  return {email: account.email};
}

export const newRecoveryCode = () => randomBytes(24).toString('base64url');
export const isRecoveryCode = code => typeof code === 'string' && /^[A-Za-z0-9_-]{32}$/.test(code);

async function takeQuota(db, key, seconds, maximum) {
  const duration = seconds * 1000;
  const now = Date.now();
  const period = Math.floor(now / duration);
  await db.prepare('DELETE FROM account_quotas WHERE expires<=?').run(now);
  const limit = await db.prepare(`INSERT INTO account_quotas(rate_key,expires,hits)
    VALUES(?,?,1) ON CONFLICT(rate_key) DO UPDATE SET hits=account_quotas.hits+1 WHERE account_quotas.hits<?`)
    .run(key + ':' + period, (period + 1) * duration, maximum);
  if (!limit.changes) fail(429, 'Submission limit reached. Try again later.');
}

export async function limitPublicSubmission(db, user) {
  if (!isMemberLogin(user.email) || user.role !== 'member') return;
  await takeQuota(db, 'public-member:' + user.id, 86_400, 8);
  await takeQuota(db, 'public-submissions', 86_400, 80);
}

export async function join(db, address, username, password) {
  if (!publicSignup) fail(403, 'Public registration is temporarily closed');
  const email = memberLogin(username);
  if (/^(admin|administrator|moderator|publisher|reviewer|muslimverse|staff|support|owner)([-_0-9].*)?$/i.test(usernameOf(username))) {
    fail(400, 'This username is reserved');
  }
  throttle('public-join:' + address, 10, 600_000);
  await takeQuota(db, 'public-signup', 3600, 160);
  const code = newRecoveryCode();
  const created = await db.prepare(`INSERT INTO users(email,hash,member_recovery,community_at)
    VALUES(?,?,?,?) ON CONFLICT(email) DO NOTHING`).run(email, await hashPassword(password), digest(code), new Date().toISOString());
  if (!created.changes) fail(409, 'This username is already in use');
  const account = await db.prepare('SELECT id,email,role,hash FROM users WHERE email=?').get(email);
  return {account, recoveryCode: code};
}

export async function recoverMember(db, address, username, code, newPassword) {
  throttle('recover:ip:' + address, 10, 600_000);
  const email = memberLogin(username);
  throttle('recover:handle:' + email, 6, 600_000);
  if (!isRecoveryCode(code)) fail(401, 'Invalid username or recovery code');
  const account = await db.prepare("SELECT id FROM users WHERE email=? AND member_recovery=? AND role<>'admin'")
    .get(email, digest(code));
  if (!account) fail(401, 'Invalid username or recovery code');
  const next = newRecoveryCode();
  const updated = await db.prepare("UPDATE users SET hash=?,member_recovery=? WHERE id=? AND member_recovery=? AND role<>'admin'")
    .run(await hashPassword(newPassword), digest(next), account.id, digest(code));
  if (!updated.changes) fail(401, 'Invalid username or recovery code');
  await db.prepare('DELETE FROM sessions WHERE user_id=?').run(account.id);
  await db.prepare("INSERT INTO audit(actor,action,target) VALUES(?,'recover_member',?)").run(account.id, account.id);
  return next;
}
