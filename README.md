# English Speaking

English Speaking is a work-in-progress web application for practising conversations in English, Uzbek, Russian, Turkish and Korean. It combines a React client with an Express API and a Groq-backed conversation partner.

## Current capabilities

- Register and sign in with an email address and password.
- Start a timed lesson with a topic and CEFR level, send messages, and request help.
- Use browser speech recognition and speech synthesis where supported and permitted.
- Generate replies with Groq, with local fallback replies if a provider request fails.

Lesson sessions and their recent context are held in server memory and do not survive a restart or work across separate server instances. The database stores user accounts and a last-lesson metadata snapshot. The tutor directory and lesson history in the UI use demonstration data; AI topic selection uses local data. These are not evidence of a tutor marketplace or persistent history.

## Structure

`backend/` contains the TypeScript, Express and MongoDB API. `front/` contains the React, Vite and TypeScript client. Each directory has its own package manifest and lockfile; there is no root package manifest.

## Local setup

Requirements: Node.js 22.12 or a compatible newer version, npm, a MongoDB database and a Groq API key. Use development credentials and never commit them. Vite variables are included in browser code and must not contain secrets.

1. Copy `backend/.env.example` to `backend/.env` and set `MONGODB_URI`, a long random `JWT_SECRET`, and `GROQ_API_KEY`.
2. Copy `front/.env.example` to `front/.env`. Its default points to port 5000; update it if the backend uses a different port.
3. In `backend/`, run `npm ci`, `npm run build`, and `npm start`.
4. In a second terminal, run `npm ci` and `npm run dev` in `front/`. Open the URL printed by Vite.

The backend also supports `npm run dev`. A clean-install run and end-to-end setup have not yet been verified. Voice features depend on browser support, microphone permission, and a secure context such as HTTPS or localhost.

The backend exposes `GET /health`, `GET /api`, `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me`, and authenticated `/api/lessons/start`, `/:sessionId/message`, `/:sessionId/help`, and `/:sessionId/end` POST routes. Active lesson text is sent to Groq when generating responses; avoid entering sensitive information.

## Project status

The backend has a small automated test suite, and a CI workflow is prepared but has not yet run on GitHub. See [CONTRIBUTING.md](CONTRIBUTING.md) for checks and [SECURITY.md](SECURITY.md) for the security reporting status. The project is licensed under the [MIT License](LICENSE); dependencies retain their own licenses.

## Use the lesson API from another application

With your backend running, sign in to a development account via `POST /api/auth/login`. Supply the returned `data.token` as the `LESSON_TOKEN` environment variable. From the repository root, run:

```sh
node examples/lesson.mjs
```

The [standalone Node.js example](examples/lesson.mjs) starts an A2 lesson, sends a practice sentence, requests a hint and closes the lesson. It uses Node's built-in fetch and defaults to `http://127.0.0.1:5000`. Set `LESSON_API_ORIGIN` to your own HTTPS backend origin for a remote integration. Message and help requests can use the backend's Groq quota.

If another open-source project uses the lesson API, you can share a public link to its integration code and describe which feature uses it in [GitHub Issues](https://github.com/Bunyodbek1505/eng_speaking/issues).

## Try a language pair

In New Lesson, choose the practice language and the language for Help independently. Enter a topic in your chosen language. Under any tutor reply, choose Translate to read it in your help language or Explain to study one expression with an example at your CEFR level. Voice support varies by browser and device. If voice input is unavailable, use the text box. The language selectors and Help panel follow the help language; much of the surrounding interface is currently in English.

To try Korean practice with Russian hints in the standalone client, set your development token as described above and run:

```sh
LESSON_LANGUAGE=ko LESSON_HELP_LANGUAGE=ru LESSON_TOPIC='아침 식사' LESSON_MESSAGE='저는 차를 좋아해요.' LESSON_QUESTION='어떻게 주문해요?' node examples/lesson.mjs
```
