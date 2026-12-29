import assert from 'node:assert/strict';
import test from 'node:test';
import {
  SlidingWindowRateLimiter,
  TokenManager,
  hashPassword,
  verifyAdminPasscode,
  verifyPassword,
} from './auth.ts';

test('hashPassword and verifyPassword use salted scrypt hashes safely', async () => {
  const hash1 = await hashPassword('SandiKuat#2026');
  const hash2 = await hashPassword('SandiKuat#2026');
  assert.notEqual(hash1, hash2);
  assert.equal(await verifyPassword('SandiKuat#2026', hash1), true);
  assert.equal(await verifyPassword('SandiSalah', hash1), false);
});

test('TokenManager issues, verifies, rejects tampering, and revokes tokens', () => {
  const manager = new TokenManager();
  const token = manager.issue({
    id: 'usr-1',
    name: 'Admin',
    email: 'admin@lbh.example',
    role: 'Super Admin',
  });

  const verified = manager.verify(token);
  assert.ok(verified);
  assert.equal(verified.sub, 'usr-1');
  assert.equal(verified.email, 'admin@lbh.example');
  assert.equal(verified.role, 'Super Admin');

  const tampered = `${token.slice(0, -2)}xx`;
  assert.equal(manager.verify(tampered), null);

  manager.revoke(token);
  assert.equal(manager.verify(token), null);
});

test('verifyAdminPasscode respects stored hash when ADMIN_PASSCODE is unset', async () => {
  const prev = process.env.ADMIN_PASSCODE;
  delete process.env.ADMIN_PASSCODE;
  try {
    const hash = await hashPassword('PasscodeRahasia123');
    assert.equal(await verifyAdminPasscode('PasscodeRahasia123', hash), true);
    assert.equal(await verifyAdminPasscode('Salah123', hash), false);
    assert.equal(await verifyAdminPasscode('PasscodeRahasia123', null), false);
  } finally {
    if (prev !== undefined) process.env.ADMIN_PASSCODE = prev;
  }
});

test('SlidingWindowRateLimiter blocks excess requests within window and resets after', () => {
  const limiter = new SlidingWindowRateLimiter(2, 10_000);
  assert.equal(limiter.consume('127.0.0.1', 1000).allowed, true);
  assert.equal(limiter.consume('127.0.0.1', 2000).allowed, true);
  const blocked = limiter.consume('127.0.0.1', 3000);
  assert.equal(blocked.allowed, false);
  assert.ok(blocked.retryAfterSeconds >= 1);

  assert.equal(limiter.consume('127.0.0.1', 12000).allowed, true);
});
