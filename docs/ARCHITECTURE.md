> Historical project notes. The current guest lesson setup and storage behavior are documented in the [README](../README.md) and [API reference](API_DOCUMENTATION.md).

# Architecture

## System shape

```text
Browser (React/Vite)
  │
  │ Axios with Bearer token from localStorage
  ▼
Express API
  ├── Helmet, CORS, JSON parser
  ├── auth and lesson routers
  ├── Zod validation / JWT auth / rate limits
  ├── MongoDB UserModel
  └── MemoryStore ── prompt builder ── Groq SDK
                       └────────────── local fallback
```

The client and server are separate Node/TypeScript packages. There is no monorepo package manifest, shared type package, API gateway, queue, cache, or persistent lesson model in the inspected repository.

## Frontend architecture

### Boot and routing

- `front/src/main.tsx` renders `App` in React `StrictMode`.
- `App` wraps a React Router `RouterProvider` in `AppProviders`.
- `AppProviders` supplies the error boundary, TanStack Query client, and Sonner toaster.
- The registered routes are `/`, `/login`, protected `/lesson`, and a catch-all not-found page. Route components are lazy-loaded.
- `ProtectedRoute` checks only for the presence of a locally stored token. It does not validate JWT freshness before rendering; a later API `401` clears auth and redirects to login.

### Client data and auth

- `auth.store.ts` stores `auth_token` and `auth_user` in `localStorage`.
- `lib/http.ts` reads the token for every Axios request and sets `Authorization: Bearer <token>`.
- Axios uses `VITE_API_BASE_URL`, a 15-second default timeout, and a 30-second timeout for message/help requests.
- Axios response interception normalizes failures into `{ status, message, errors? }`; on `401`, it clears local auth and navigates to `/login?redirect=...` by assigning `window.location.href`.
- React Query has five-minute stale time, ten-minute garbage-collection time, no refetch-on-focus, and retries non-4xx failures fewer than two times. Mutations surface non-401 errors as toast notifications.

### Lesson UI execution path

1. `useTopicSelection` holds the selected level, duration, and topic. Its “AI generate” action picks a value from `AI_GENERATED_TOPICS` locally after 1.5 seconds.
2. `useLessonState.startLesson` sends an API request with hard-coded `language: 'en'` and `role: 'teacher'`.
3. `useLessonPage` requires a secure, speech-capable browser and microphone permission before starting. It creates a browser `SpeechRecognition`/`webkitSpeechRecognition` instance, then coordinates recognition with TTS to reduce audio feedback.
4. `useLessonState` owns the client chat transcript and stores the server session ID in a React ref. It calls start/message/help/end endpoints.
5. `speech.ts` reads AI text using browser `speechSynthesis`; it does not call an external text-to-speech service.
6. The lesson timer is client-side only. Reaching zero does not itself invoke `endLesson`; server expiry is independently enforced on message/help requests.

### Dormant or static frontend areas

- `pages/dashboard` and `pages/profile` exist but are not in the active router.
- Tutor cards, availability, prices, and history are static constants; booking has no handler/API.
- Several empty API modules exist under `pages/dashboard`, `pages/profile`, and `pages/lessonPage/api`; only `login.ts`, `lesson.ts`, and `hooks/api/useMe.ts` make requests.

## Backend architecture

### Process startup and middleware

`backend/index.ts` starts Express first, then attempts MongoDB connection. `connectDB` returns `false` after a five-second server-selection timeout, so the API remains listening in a degraded mode. Database-dependent account/profile operations can then fail, while existing JWT holders can start and use in-memory lessons.

`backend/app.ts` installs, in order:

1. `helmet()`
2. `cors()` with no custom options
3. `express.json()`
4. `/health` and `/api` routes
5. `/api/auth` and `/api/lessons` routers
6. the global error handler

### Layering

| Layer | Responsibility |
| --- | --- |
| `routes/` | HTTP method/path definitions and middleware composition |
| `middlewares/` | JWT parsing and authenticated-user request rate limit |
| `controllers/` | Zod parse, service invocation, response envelope, error forwarding |
| `validation/` | Zod schemas for request bodies |
| `services/` | Authentication and lesson business logic |
| `models/` | MongoDB schema/model declaration |
| `utils/` | Common error, response, time, crypto, JWT, and in-memory session helpers |

### Authentication path

`register` hashes a password with bcrypt (10 rounds), creates a user, and signs a JWT containing `{ sub, email }`. `login` checks the password hash, updates `lastLoginAt`, and signs the same payload. The `authenticate` middleware expects `Authorization: Bearer <token>`, verifies it using `JWT_SECRET`, and attaches `{ sub, email }` to `req.user`.

No roles, permissions, refresh tokens, token revocation list, password reset, email verification, or social login implementation was found.

### Lesson path and data lifetime

1. An authenticated `/start` request validates the lesson configuration and creates a UUID session in the singleton `MemoryStore`.
2. The service stores an AI opening message in that session and returns its ID and calculated expiration time. If MongoDB is connected, it asynchronously overwrites the user’s `lastLessonMeta` snapshot.
3. A message request confirms the session exists, belongs to the caller, and has not expired. It constructs a prompt from up to eight recent context turns, calls Groq, rejects repeated/reused questions when detected, and falls back to local reply generation if needed.
4. A help request uses the same session validation but does not add the returned help text to context.
5. An end request deletes the session. If the DB is connected, it asynchronously sets `lastLessonMeta.endedAt` for the caller.
6. The memory-store cleanup interval removes expired sessions every 60 seconds. Sessions vanish when the Node process restarts and are not shared across server instances.

### AI response path

- `promptBuilder.service.ts` defines CEFR-level prompts, role behavior, normal and help modes, a recent-question reminder, and a single-turn constraint.
- `groq.service.ts` calls `llama-3.3-70b-versatile` with a maximum token count that varies by level (60 to 200 for normal replies; 250 for help). It sanitizes self-dialogue patterns from returned text.
- `fallbackLesson.service.ts` creates opening, reply, and help text from lesson context. It includes a small set of targeted teacher-mode corrections and avoids repeating candidates where possible.

The Groq client is initialized when `groq.service.ts` is imported, so `GROQ_API_KEY` must be present even if local fallback is later used.

## Error and rate-limit behavior

- Controllers return validation failures as `422` with code `VALIDATION_ERROR`.
- `AppError` produces `{ ok: false, error: { message, code } }` with its supplied status.
- Duplicate-key error code `11000` becomes `409 DUPLICATE_EMAIL`.
- Other exceptions become `500 INTERNAL_ERROR`; the current implementation returns the original `Error.message` to the caller.
- Register and login are limited to 10 requests per IP per minute.
- Authenticated message and help requests are limited to 30 requests per authenticated user per minute (IP fallback only if no user ID is available).

## Architectural constraints to preserve

- MongoDB stores users, not complete conversations.
- The server’s in-memory session model makes horizontal scaling, restarts, and sticky-session behavior a deliberate future design decision.
- The local fallback is part of lesson availability, not a mock. Preserve it when changing the provider path.
- Browser voice support is a client prerequisite and requires HTTPS or localhost due to microphone security constraints.
