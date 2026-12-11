const test = require('node:test');
const assert = require('node:assert/strict');
process.env.GROQ_API_KEY = '';
const app = require('../dist/app').default;

test('guest lessons run without external services and isolate each session', async t => {
  const server = app.listen(0, '127.0.0.1');
  await new Promise(resolve => server.once('listening', resolve));
  t.after(() => new Promise(resolve => server.close(resolve)));
  const base = 'http://127.0.0.1:' + server.address().port + '/api/lessons/';
  const post = (path, body, token) => fetch(base + path, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...(token && { Authorization: 'Bearer ' + token }) },
    body: JSON.stringify(body),
  });
  const input = { topic: 'Tea', language: 'en', level: 'A2', role: 'friend', durationMin: 5 };
  const first = await post('start', input);
  assert.equal(first.status, 201);
  const { sessionId, lessonToken } = (await first.json()).data;
  const other = (await (await post('start', input)).json()).data;
  for (const [path, body] of [['message', { text: 'I like tea.' }], ['help', {}], ['end', {}]]) {
    assert.equal((await post(sessionId + '/' + path, body, other.lessonToken)).status, 403);
    assert.equal((await post(sessionId + '/' + path, body, lessonToken)).status, 200);
  }
  assert.equal((await post(sessionId + '/help', {}, lessonToken)).status, 404);
});
