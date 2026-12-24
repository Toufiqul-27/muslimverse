import { generateAuthenticationOptions, generateRegistrationOptions,
  verifyAuthenticationResponse, verifyRegistrationResponse } from '@simplewebauthn/server';
import { digest, fail, mfaEnabled } from './security.mjs';
import { isRecoveryCode, newRecoveryCode } from './accounts.mjs';

export const requireAdminFactor = process.env.NODE_ENV === 'production' || process.env.REQUIRE_ADMIN_MFA === '1';

function siteOf(req) {
  const configured = process.env.PUBLIC_ORIGIN || process.env.RENDER_EXTERNAL_URL;
  const url = new URL(configured || 'http://' + req.headers.host);
  if (url.protocol !== 'https:' && !['localhost','127.0.0.1'].includes(url.hostname)) fail(400, 'Open the canonical HTTPS site to use a passkey');
  if (req.headers.origin && req.headers.origin !== url.origin) fail(403, 'Open the canonical site to use a passkey');
  return {origin: url.origin, rpID: url.hostname};
}

async function storeChallenge(db, userId, purpose, challenge, sessionHash = '') {
  const expires = Date.now() + 300_000;
  await db.prepare(`INSERT INTO auth_challenges(user_id,purpose,challenge,expires,session_hash) VALUES(?,?,?,?,?)
    ON CONFLICT(user_id,purpose) DO UPDATE SET challenge=excluded.challenge,expires=excluded.expires,session_hash=excluded.session_hash`)
    .run(userId, purpose, challenge, expires, sessionHash);
}

async function readChallenge(db, userId, purpose, sessionHash = '') {
  const row = await db.prepare('SELECT challenge FROM auth_challenges WHERE user_id=? AND purpose=? AND expires>? AND session_hash=?')
    .get(userId, purpose, Date.now(), sessionHash);
  if (!row) fail(401, 'This passkey request expired. Start again.');
  return row.challenge;
}

async function consumeChallenge(db, userId, purpose, challenge) {
  const claimed = await db.prepare('DELETE FROM auth_challenges WHERE user_id=? AND purpose=? AND challenge=? AND expires>?')
    .run(userId, purpose, challenge, Date.now());
  if (!claimed.changes) fail(409, 'This passkey request expired. Start again.');
}

export async function registrationOptions(db, req, user, token) {
  if (mfaEnabled) fail(409, 'This administrator uses an authenticator code');
  if (user.adminMfaEnrolled && !user.adminSecure) fail(403, 'Sign in with your current passkey first');
  const {rpID} = siteOf(req);
  const options = await generateRegistrationOptions({
    rpID, rpName: 'MuslimVerse', userName: user.email, userID: new TextEncoder().encode('admin-' + user.id),
    attestationType: 'none', authenticatorSelection: {userVerification:'required',residentKey:'preferred'},
    supportedAlgorithmIDs: [-7, -257]
  });
  await storeChallenge(db, user.id, 'enrol', options.challenge, digest(token));
  return options;
}

export async function registerPasskey(db, req, user, token, response) {
  if (mfaEnabled) fail(409, 'This administrator uses an authenticator code');
  if (user.adminMfaEnrolled && !user.adminSecure) fail(403, 'Sign in with your current passkey first');
  const {rpID, origin} = siteOf(req);
  const challenge = await readChallenge(db, user.id, 'enrol', digest(token));
  const result = await verifyRegistrationResponse({response, expectedChallenge:challenge, expectedOrigin:origin,
    expectedRPID:rpID, requireUserVerification:true}).catch(() => null);
  if (!result?.verified || !result.registrationInfo?.credential) fail(400, 'Passkey registration could not be verified');
  await consumeChallenge(db, user.id, 'enrol', challenge);
  const credential = result.registrationInfo.credential;
  const code = newRecoveryCode();
  const account = await db.prepare('SELECT id,email,hash,role,passkey_id FROM users WHERE id=?').get(user.id);
  const previous = account.passkey_id;
  if (previous && !user.adminSecure) fail(409, 'A passkey was already set up. Sign in again.');
  const saved = await db.prepare(`UPDATE users SET passkey_id=?,passkey_key=?,passkey_counter=?,passkey_recovery=?
    WHERE id=? AND role='admin' AND COALESCE(passkey_id,'')=? AND hash=?`)
    .run(credential.id, Buffer.from(credential.publicKey).toString('base64url'), credential.counter, digest(code), user.id, previous || '', account.hash);
  if (!saved.changes) fail(409, 'The account changed. Sign in again.');
  await db.prepare('DELETE FROM sessions WHERE user_id=?').run(user.id);
  return {account, recoveryCode:code};
}

export async function authenticationOptions(db, req, account) {
  const {rpID} = siteOf(req);
  const options = await generateAuthenticationOptions({
    rpID, allowCredentials:[{id:account.passkey_id}], userVerification:'required'
  });
  await storeChallenge(db, account.id, 'login', options.challenge);
  return options;
}

export async function verifyPasskey(db, req, account, response) {
  const {rpID, origin} = siteOf(req);
  const challenge = await readChallenge(db, account.id, 'login');
  const credential = {id:account.passkey_id, publicKey:new Uint8Array(Buffer.from(account.passkey_key,'base64url')),
    counter:Number(account.passkey_counter)};
  const result = await verifyAuthenticationResponse({response, expectedChallenge:challenge,
    expectedOrigin:origin, expectedRPID:rpID, credential, requireUserVerification:true}).catch(() => null);
  if (!result?.verified) fail(401, 'Passkey verification failed', 'passkey_required');
  await consumeChallenge(db, account.id, 'login', challenge);
  const updated = await db.prepare('UPDATE users SET passkey_counter=? WHERE id=? AND passkey_id=? AND passkey_counter=?')
    .run(result.authenticationInfo.newCounter, account.id, credential.id, credential.counter);
  if (!updated.changes) fail(409, 'The sign-in changed. Try again.');
}

export async function recoverAdminFactor(db, account, code) {
  if (!isRecoveryCode(code)) fail(401, 'Invalid backup code');
  const claimed = await db.prepare("UPDATE users SET passkey_recovery=NULL WHERE id=? AND role='admin' AND passkey_recovery=?")
    .run(account.id, digest(code));
  if (!claimed.changes) fail(401, 'Invalid backup code');
  await db.prepare('DELETE FROM sessions WHERE user_id=?').run(account.id);
}
