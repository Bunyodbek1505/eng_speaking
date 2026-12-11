# English Speaking

English Speaking is a work-in-progress web application for practising conversations in English, Uzbek, Russian, Turkish and Korean. It combines a React client with an Express API and a Groq-backed conversation partner.

## Current capabilities

- Start a guest lesson immediately. Each lesson has its own temporary access token.
- Start a timed lesson with a topic and CEFR level, send messages, and request help.
- Use browser speech recognition and speech synthesis where supported and permitted.
- Generate replies with Groq, with local fallback replies if a provider request fails.

Lesson sessions and their recent context are held in server memory and do not survive a restart or work across separate server instances. The tutor directory and lesson history in the UI use demonstration data; AI topic selection uses local data. These are not evidence of a tutor marketplace or persistent history.

## Structure

`backend/` contains the TypeScript and Express API. `front/` contains the React, Vite and TypeScript client. Each directory has its own package manifest and lockfile; there is no root package manifest.

## Local setup

Use Node.js 22.12+ and npm. From a fresh checkout, open two terminals.

```sh
cd backend
npm ci
npm run build
npm start
```

```sh
cd front
npm ci
npm run dev
```

Open the Vite URL and select **Start Lesson**. The local practice mode works without an account, database or API key. It provides scripted turns and hints. For generated conversations, translations and explanations, set `GROQ_API_KEY` in an ignored `backend/.env` file and restart the backend. Groq receives the lesson text used for these requests. Browser voice support depends on device, language and microphone permission. Text input is available.

The default API origin is port 5000. For another host, set `VITE_API_BASE_URL` in the frontend environment. Vite variables are public. See the [lesson API](docs/API_DOCUMENTATION.md), [contributing guide](CONTRIBUTING.md), [security policy](SECURITY.md) and [MIT license](LICENSE).

## Use the lesson API from another application

With your backend running, execute the example. From the repository root, run:

```sh
node examples/lesson.mjs
```

The [standalone Node.js example](examples/lesson.mjs) starts an A2 lesson, sends a practice sentence, requests a hint and closes the lesson. It uses Node's built-in fetch and defaults to `http://127.0.0.1:5000`. Set `LESSON_API_ORIGIN` to your own HTTPS backend origin for a remote integration. Message and help requests can use the backend's Groq quota.

If another open-source project uses the lesson API, you can share a public link to its integration code and describe which feature uses it in [GitHub Issues](https://github.com/Bunyodbek1505/eng_speaking/issues).

## Try a language pair

In New Lesson, choose the practice language and the language for Help independently. Enter a topic in your chosen language. Under any tutor reply, choose Translate to read it in your help language or Explain to study one expression with an example at your CEFR level. Voice support varies by browser and device. If voice input is unavailable, use the text box. The language selectors and Help panel follow the help language; much of the surrounding interface is currently in English.

To try Korean practice with Russian hints in the standalone client, run:

```sh
LESSON_LANGUAGE=ko LESSON_HELP_LANGUAGE=ru LESSON_TOPIC='아침 식사' LESSON_MESSAGE='저는 차를 좋아해요.' LESSON_QUESTION='어떻게 주문해요?' node examples/lesson.mjs
```
