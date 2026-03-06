# 🎤 AI Speaking App - Tuzatilgan Xatolar

## 📋 Tahlil natijalari

### ✅ Tuzatilgan xatolar:

#### 1. **Backend - Rate Limit IPv6 xatoligi**

**Muammo:** `express-rate-limit` kutubxonasi IPv6 manzillarni to'g'ri boshqarmasligidan xatolik chiqayotgan edi.

**Fayl:** `backend/middlewares/rateLimitUser.middleware.ts`

**Yechim:**

```typescript
import rateLimit, { ipKeyGenerator } from "express-rate-limit";

keyGenerator: (req) => req.user?.sub ?? ipKeyGenerator(req);
```

---

#### 2. **Mikrofon ruxsati aniq so'ralmayapti**

**Muammo:** Brauzer mikrofon ruxsatini avtomatik so'ramasdi, foydalanuvchi birinchi marta gaplashganda xatolik chiqardi.

**Fayl:** `front/src/pages/lessonPage/utils/speech.ts`

**Yechim:** Mikrofon ruxsatini aniq so'rash funksiyalari qo'shildi:

```typescript
export async function requestMicrophonePermission(): Promise<boolean>;
export async function checkMicrophonePermission(): Promise<
  "granted" | "denied" | "prompt"
>;
```

---

#### 3. **Brauzer qo'llab-quvvatlash tekshiruvi yo'q**

**Muammo:** Ba'zi brauzerlar SpeechRecognition API ni qo'llab-quvvatlamaydi, lekin ilova buni tekshirmaydi.

**Fayl:** `front/src/pages/lessonPage/utils/browserCheck.ts` (yangi fayl)

**Yechim:**

- Brauzer imkoniyatlarini to'liq tekshirish
- HTTPS/localhost talab qilinishini tekshirish
- Foydalanuvchiga tushunarli xatolik xabarlari

```typescript
export function checkBrowserSupport(): BrowserSupport;
export function getFeatureErrorMessage(support: BrowserSupport): string | null;
export function logBrowserInfo(): void;
```

---

#### 4. **SpeechRecognition xatolarini yaxshi boshqarmaslik**

**Muammo:** `not-allowed`, `audio-capture`, `network` kabi xatolar foydalanuvchiga ko'rsatilmaydi.

**Fayl:** `front/src/pages/lessonPage/hooks/useLessonPage.ts`

**Yechim:** Barcha xatolar uchun aniq xabarlar va handling:

```typescript
rec.onerror = (ev: any) => {
  if (ev.error === "not-allowed") {
    alert("🎤 Mikrofon ruxsati berilmadi...");
  }
  if (ev.error === "audio-capture") {
    alert("🎤 Mikrofon bilan muammo...");
  }
  // ... va boshqalar
};
```

---

#### 5. **Lesson boshlanishida ruxsat olish**

**Muammo:** Mikrofon ruxsati lesson boshlanganidan keyin so'ralayotgan edi, bu user gesture ichida bo'lmasligi kerak.

**Yechim:** `handleStartLesson` da sinxron ravishda ruxsat so'rash:

```typescript
const handleStartLesson = async (config: LessonConfig) => {
  // Check browser support
  const support = checkBrowserSupport();
  const errorMsg = getFeatureErrorMessage(support);
  if (errorMsg) {
    alert(errorMsg);
    return;
  }

  // Request microphone permission
  const micGranted = await requestMicrophonePermission();
  if (!micGranted) {
    alert("🎤 Mikrofon ruxsati kerak!");
    return;
  }

  // Continue with lesson start...
};
```

---

## 🚀 Qanday ishlatish

### 1. Backend ishga tushirish:

```bash
cd backend
npm run dev
```

Backend `http://0.0.0.0:4000` da ishga tushadi.

### 2. Frontend ishga tushirish:

```bash
cd front
npm run dev
```

Frontend `http://localhost:5173` da ochiladi.

### 3. Muhim shartlar:

- ✅ **HTTPS yoki localhost** ishlatilishi shart (mikrofon uchun)
- ✅ **Chrome, Edge yoki Safari** brauzerlaridan foydalaning
- ✅ Mikrofon ruxsatini bering
- ✅ MongoDB Atlas IP whitelist'ga IP manzilni qo'shing

---

## 🔧 Texnik tafsilotlar

### Ishlatiladigan API lar:

1. **Web Speech API** - SpeechRecognition (STT - Speech to Text)
2. **Web Speech API** - SpeechSynthesis (TTS - Text to Speech)
3. **MediaDevices API** - getUserMedia (mikrofon ruxsati)

### Brauzer qo'llab-quvvatlash:

| Brauzer | Speech Recognition | Speech Synthesis | Mikrofon |
| ------- | ------------------ | ---------------- | -------- |
| Chrome  | ✅                 | ✅               | ✅       |
| Safari  | ✅ (iOS 14.3+)     | ✅               | ✅       |
| Edge    | ✅                 | ✅               | ✅       |
| Firefox | ❌                 | ✅               | ✅       |

### Xavfsizlik talablari:

- 🔒 HTTPS yoki localhost (HTTP ishlamaydi)
- 🎤 Mikrofon ruxsati (brauzerdan so'raladi)
- 🌐 Internetga ulanish (Speech Recognition online ishlaydi)

---

## 🐛 Yana qolgan muammolar va takomillashtirishlar

### Kelajakda qo'shish mumkin:

1. **Offline Speech Recognition** - brauzer offline rejimda ishlamaydi
2. **Custom wake word** - "Hey AI" deb boshlash
3. **Voice activity detection** - gapirish boshlanishini aniqlash
4. **Audio feedback** - mikrofon ishlayotganini ko'rsatish (waveform)
5. **Retry logic** - tarmoq xatoligida qayta urinish

### Optimizatsiyalar:

- [ ] SpeechRecognition session timeout handling
- [ ] Better error recovery
- [ ] Audio level indicator
- [ ] Push-to-talk mode (mikrofon faqat bosilganda)

---

## 📞 Yordam

Agar muammo bo'lsa:

1. Brauzer konsolini oching (F12)
2. `🌐 Browser Compatibility Check` ni ko'ring
3. Xatolar bo'lsa, screenshot oling va menga yuboring

---

**Muallif:** GitHub Copilot  
**Sana:** 2026-03-05
