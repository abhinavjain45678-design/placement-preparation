import test from 'node:test';
import assert from 'node:assert/strict';
import { hashPassword, isValidEmail, signToken, verifyPassword, verifyToken } from './auth-utils';

test('hashPassword and verifyPassword validate matching credentials and reject mismatches', () => {
  const hash = hashPassword('CampusReady2026!');
  assert.ok(hash.includes(':'));
  assert.equal(verifyPassword('CampusReady2026!', hash), true);
  assert.equal(verifyPassword('WrongPass123', hash), false);
});

test('signToken and verifyToken round-trip valid payloads and reject tampered tokens', () => {
  const token = signToken('user-uuid-1', 'student@college.edu', 3600);
  const payload = verifyToken(token);
  assert.ok(payload);
  assert.equal(payload.sub, 'user-uuid-1');
  assert.equal(payload.email, 'student@college.edu');

  const tampered = `${token.slice(0, -4)}AAAA`;
  assert.equal(verifyToken(tampered), null);
});

test('verifyToken rejects expired tokens', () => {
  const expired = signToken('user-uuid-2', 'expired@college.edu', -10);
  assert.equal(verifyToken(expired), null);
});

test('isValidEmail validates basic email formats', () => {
  assert.equal(isValidEmail('ananya@iit.ac.in'), true);
  assert.equal(isValidEmail('invalid-email'), false);
});
