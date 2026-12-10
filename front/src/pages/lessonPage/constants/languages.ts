export const languages = {
  en: { translate: 'Translate', explain: 'Explain', label: 'English', voice: 'en-US', practice: 'Practice language', help: 'Help language', helpTitle: 'Help', loading: 'Getting help…' },
  uz: { translate: 'Tarjima', explain: 'Izoh', label: 'O‘zbekcha', voice: 'uz-UZ', practice: 'Mashq tili', help: 'Yordam tili', helpTitle: 'Yordam', loading: 'Yordam tayyorlanmoqda…' },
  ru: { translate: 'Перевод', explain: 'Пояснить', label: 'Русский', voice: 'ru-RU', practice: 'Язык практики', help: 'Язык подсказок', helpTitle: 'Подсказка', loading: 'Готовим подсказку…' },
  tr: { translate: 'Çevir', explain: 'Açıkla', label: 'Türkçe', voice: 'tr-TR', practice: 'Alıştırma dili', help: 'Yardım dili', helpTitle: 'Yardım', loading: 'Yardım hazırlanıyor…' },
  ko: { translate: '번역', explain: '표현 설명', label: '한국어', voice: 'ko-KR', practice: '연습 언어', help: '도움말 언어', helpTitle: '도움말', loading: '도움말 준비 중…' },
} as const;

export type LanguageCode = keyof typeof languages;
export const languageCodes = Object.keys(languages) as LanguageCode[];
