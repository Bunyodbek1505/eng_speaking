const test = require('node:test');
const assert = require('node:assert/strict');
const { errorHandler, AppError } = require('../dist/utils/errors');
const { registerSchema } = require('../dist/validation/auth.schema');
const { startLessonSchema, messageLessonSchema } = require('../dist/validation/lesson.validation');

function response() {
  return { statusCode: null, body: null, status(code) { this.statusCode = code; return this; }, json(body) { this.body = body; return this; } };
}

test('unexpected failures do not disclose internal error messages', () => {
  const res = response();
  const original = console.error;
  console.error = () => {};
  try { errorHandler(new Error('private infrastructure detail'), {}, res, () => {}); }
  finally { console.error = original; }
  assert.equal(res.statusCode, 500);
  assert.deepEqual(res.body, { ok: false, error: { message: 'Internal server error', code: 'INTERNAL_ERROR' } });
});

test('intentional application errors retain their status and code', () => {
  const res = response();
  errorHandler(new AppError('Access denied', 403, 'FORBIDDEN'), {}, res, () => {});
  assert.equal(res.statusCode, 403);
  assert.equal(res.body.error.code, 'FORBIDDEN');
});

test('authentication and lesson input validation reject malformed data', () => {
  assert.equal(registerSchema.safeParse({ email: 'invalid', password: '123', name: '' }).success, false);
  assert.equal(startLessonSchema.safeParse({ language: 'en', level: 'A2', role: 'teacher', topic: 'Food', durationMin: 61 }).success, false);
  assert.equal(messageLessonSchema.safeParse({ text: 'a'.repeat(2001) }).success, false);
  assert.equal(messageLessonSchema.safeParse({ text: 'Hello' }).success, true);
});
