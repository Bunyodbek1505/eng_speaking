export const languageCodes = ["en", "uz", "ru", "tr", "ko"] as const;
export type LanguageCode = typeof languageCodes[number];

interface LanguagePack {
  name: string;
  opening: (topic: string) => string;
  questions: string[];
  example: string;
  hint: string;
}

export const lessonLanguages: Record<LanguageCode, LanguagePack> = {
  en: {
    name: "English", opening: topic => "Let's talk about " + topic + ".",
    questions: ["What do you like about it?", "Can you give an example?", "What would you like to try?"],
    example: "I would like to try it.", hint: "Use the example as a starting point. Change one detail to make it true for you.",
  },
  uz: {
    name: "Uzbek", opening: topic => "Salom! Bugungi mavzu — " + topic + ".",
    questions: ["Bu mavzuda sizga nima yoqadi?", "Bitta misol ayta olasizmi?", "Nimani sinab ko‘rmoqchisiz?"],
    example: "Men buni sinab ko‘rmoqchiman.", hint: "Namunadan foydalaning. Bitta tafsilotni o‘zingizga moslab o‘zgartiring.",
  },
  ru: {
    name: "Russian", opening: topic => "Привет! Наша тема — " + topic + ".",
    questions: ["Что вам в этом нравится?", "Можете привести пример?", "Что бы вы хотели попробовать?"],
    example: "Я хочу это попробовать.", hint: "Возьмите пример за основу. Измените одну деталь, чтобы рассказать о себе.",
  },
  tr: {
    name: "Turkish", opening: topic => "Merhaba! Bugünkü konumuz: " + topic + ".",
    questions: ["Bu konuda neyi seviyorsunuz?", "Bir örnek verebilir misiniz?", "Neyi denemek istersiniz?"],
    example: "Bunu denemek istiyorum.", hint: "Örnek cümleden başlayın. Bir ayrıntıyı kendinize göre değiştirin.",
  },
  ko: {
    name: "Korean", opening: topic => "안녕하세요! 오늘의 주제는 " + topic + "입니다.",
    questions: ["어떤 점이 좋은가요?", "예를 하나 들어 주실 수 있나요?", "무엇을 해 보고 싶으세요?"],
    example: "저는 그걸 해 보고 싶어요.", hint: "예문을 참고하세요. 자신의 상황에 맞게 한 부분을 바꿔 보세요.",
  },
};
