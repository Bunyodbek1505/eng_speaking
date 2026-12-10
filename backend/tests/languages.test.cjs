const test = require('node:test');
const assert = require('node:assert/strict');
const { languageCodes, lessonLanguages } = require('../dist/config/lessonLanguages');
const { startLessonSchema } = require('../dist/validation/lesson.validation');
const { buildNormalMessages, buildHelpMessages } = require('../dist/services/promptBuilder.service');
const { buildFallbackHelp, buildFallbackReply, buildOpeningReply } = require('../dist/services/fallbackLesson.service');

const input = { language: 'en', level: 'A2', role: 'teacher', topic: '여행', durationMin: 5 };
test('existing clients get Uzbek help and unsupported codes fail validation', () => {
  assert.equal(startLessonSchema.parse(input).helpLanguage, 'uz');
  for (const field of ['language', 'helpLanguage']) {
    assert.equal(startLessonSchema.safeParse({ ...input, [field]: 'unknown' }).success, false);
  }
});

for (const language of languageCodes) {
  test('practice and help selection for ' + language, () => {
    for (const helpLanguage of languageCodes) {
      const session = { ...startLessonSchema.parse({ ...input, language, helpLanguage }), sessionId: 'demo', context: [] };
      const pack = lessonLanguages[language];
      const help = lessonLanguages[helpLanguage];
      assert.ok(buildNormalMessages(session, 'Hi')[0].content.includes(pack.name));
      assert.ok(buildHelpMessages(session)[0].content.includes(help.name));
      const opener = buildOpeningReply(session);
      session.context.push({ sender: 'ai', text: opener });
      if (language !== 'en') {
        assert.equal(opener, pack.opening(input.topic) + ' ' + pack.questions[0]);
        assert.equal(buildFallbackReply(session, 'Hi'), pack.questions[1]);
      }
      if (language !== 'en' || helpLanguage !== 'uz') {
        assert.equal(buildFallbackHelp(session), [pack.example, help.hint, opener].join('\n\n'));
      }
    }
  });
}

test('coaching uses the selected reply, language pair and learner level', () => {
  const { buildCoachingMessages } = require('../dist/services/promptBuilder.service');
  const { helpLessonSchema } = require('../dist/validation/lesson.validation');
  const text = '차 한 잔 주세요.';
  const session = { language: 'ko', helpLanguage: 'uz', level: 'A2' };
  for (const action of ['translate', 'explain']) {
    assert.ok(helpLessonSchema.safeParse({ action, text }).success);
    const [task, material] = buildCoachingMessages(session, action, text);
    assert.match(task.content, /Korean/);
    assert.match(task.content, /Uzbek/);
    assert.match(task.content, action === 'translate' ? /only the translation/ : /CEFR A2/);
    assert.deepEqual(material, { role: 'user', content: text });
  }
  for (const request of [{}, { stuckOn: 'How do I order tea?' }]) {
    assert.ok(helpLessonSchema.safeParse(request).success);
  }
  for (const request of [{ action: 'translate' }, { action: 'explain', text: ' ' }, { action: 'unknown', text }]) {
    assert.equal(helpLessonSchema.safeParse(request).success, false);
  }
});
