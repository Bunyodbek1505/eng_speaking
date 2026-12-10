// Run with Node.js 22.12+ against your own backend.
const token = process.env.LESSON_TOKEN;
const base = new URL(process.env.LESSON_API_ORIGIN || 'http://127.0.0.1:5000');

async function post(path, body = {}) {
  const response = await fetch(new URL('/api/lessons/' + path, base), {
    method: 'POST',
    redirect: 'error',
    signal: AbortSignal.timeout(30_000),
    headers: { Authorization: 'Bearer ' + token, 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  if (!response.ok) throw new Error('Lesson request failed with HTTP ' + response.status);
  return (await response.json()).data;
}

async function run() {
  if (!token) throw new Error('Set LESSON_TOKEN to a development account access token.');
  const local = ['localhost', '127.0.0.1', '[::1]'].includes(base.hostname);
  if (base.protocol !== 'https:' && !(local && base.protocol === 'http:')) {
    throw new Error('Use HTTPS or a loopback HTTP server.');
  }
  const session = await post('start', {
    topic: process.env.LESSON_TOPIC || 'Ordering breakfast',
    language: process.env.LESSON_LANGUAGE || 'en',
    helpLanguage: process.env.LESSON_HELP_LANGUAGE || 'uz',
    level: 'A2', role: 'teacher', durationMin: 5,
  });
  const id = encodeURIComponent(session.sessionId);
  try {
    console.log(session.opener);
    const answer = await post(id + '/message', { text: process.env.LESSON_MESSAGE || 'I would like some tea, please.' });
    console.log(answer.reply);
    const hint = await post(id + '/help', { stuckOn: process.env.LESSON_QUESTION || 'How do I politely ask for the bill?' });
    console.log(hint.helpText);
  } finally {
    await post(id + '/end');
  }
}

run().catch(error => {
  console.error(error.message);
  process.exitCode = 1;
});
