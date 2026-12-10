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
