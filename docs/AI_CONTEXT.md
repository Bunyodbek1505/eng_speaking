> Historical project notes. The current guest lesson setup and storage behavior are documented in the [README](../README.md) and [API reference](API_DOCUMENTATION.md).

# AI Context — eng_speaking

> **Audit baseline:** 2026-12-08, current local working tree based on commit `c476835` (`improve`). The working tree already contained uncommitted application changes during this audit; this documentation describes the code present in that working tree, not only `HEAD`.

## Project summary

`eng_speaking` is a full-stack English speaking-practice application. Authenticated users configure a timed lesson, converse with a level-aware AI tutor, and can use browser speech recognition and speech synthesis. The server asks Groq for a reply and uses a deterministic local fallback when the Groq call fails.

The only persistent domain model is a MongoDB user record. Active lessons and their rolling chat context are process-local, in-memory data; they are not stored in MongoDB.

## Main technologies

| Area | Implementation |
| --- | --- |
| Client | React 19, TypeScript, Vite 7, React Router 7 |
| Client state/network | TanStack React Query, Axios, localStorage |
| Styling/UI | Tailwind CSS 4, Radix Slot, Lucide, Sonner |
| Browser voice | Web Speech Recognition, Web Speech Synthesis, MediaDevices APIs |
| Server | Node.js, Express 5, TypeScript |
| Persistence | MongoDB via Mongoose 9 |
| Auth/security | bcrypt, JWT, Zod, Helmet, CORS, express-rate-limit |
| AI provider | `groq-sdk`, model `llama-3.3-70b-versatile` |

## Important directories

| Path | Purpose |
| --- | --- |
| `front/src/app/router/` | Browser routes and auth gate |
| `front/src/pages/login/` | Login/registration view and mutations |
| `front/src/pages/lessonPage/` | Lesson configuration, chat, timer, voice orchestration, API client |
| `front/src/lib/http.ts` | Axios instance, JWT attachment, normalized errors and 401 redirect |
| `front/src/store/auth.store.ts` | `localStorage` token/user storage |
| `backend/app.ts` | Express middleware, health routes, route mounting |
| `backend/routes/`, `controllers/`, `validation/` | HTTP routing, Zod validation, request handling |
| `backend/services/` | Authentication, lesson orchestration, Groq prompting, local fallback |
| `backend/models/user.model.ts` | Only Mongoose model |
| `backend/utils/memoryStore.util.ts` | In-memory lesson sessions and eight-turn context window |
| `docs/` | This AI-readable project documentation system |

## Architecture overview

```text
React/Vite browser
  ├─ localStorage JWT → Axios Authorization header
  ├─ browser voice APIs (mic/STT and TTS)
  └─ REST calls → Express API
                    ├─ JWT + validation + rate limiting
                    ├─ MongoDB UserModel (accounts and last lesson metadata)
                    ├─ process-local MemoryStore (active sessions)
                    └─ Groq chat completion → local fallback on failure
```

Read [ARCHITECTURE.md](ARCHITECTURE.md), [DATABASE.md](DATABASE.md), and [API_DOCUMENTATION.md](API_DOCUMENTATION.md) before changing cross-layer behavior.

## Rules for reading source code

1. Start here, then read `PROJECT_OVERVIEW.md`, `ARCHITECTURE.md`, `DEVELOPMENT_RULES.md`, and the task-relevant API/database document.
2. Inspect only the files on the execution path for the requested change. Use `git diff` first when a change may overlap existing work.
3. Do not recursively scan `node_modules`, `dist`, build output, lockfiles, binaries, or generated files unless the task specifically concerns them.
4. For a client API change, read the matching backend route, controller, validator, service, and client API module. Do not infer an endpoint from a component name.
5. For lesson behavior, read `backend/services/lesson.service.ts`, `promptBuilder.service.ts`, `fallbackLesson.service.ts`, and `memoryStore.util.ts` before changing only one in isolation.
6. Treat UI marketing copy, placeholder components, and static tutor/history data as claims to verify against the source; they are not proof of implemented backend features.

## Rules for modifying files

- Preserve unrelated working-tree changes. This repository was already dirty at the audit baseline.
- Do not change application source when the task is documentation-only.
- Put HTTP validation in `backend/validation`, thin request handling in `controllers`, business logic in `services`, and route composition in `routes`.
- Keep active lesson data in the memory store unless the task explicitly designs persistence and migration behavior.
- Maintain the server’s `{ ok, data }` / `{ ok: false, error }` response envelope.
- Do not expose, log, commit, or copy values from `.env` files. `VITE_*` values are bundled into the client and must never contain secrets.
- Match the conventions of the file being edited. Backend files predominantly use double quotes; frontend files use single quotes, semicolons, and Prettier/Tailwind class sorting.

## Testing and verification

There is no test script or committed automated test suite at this baseline.

Run the relevant checks from the appropriate package directory:

```bash
cd backend && npm run build
cd front && npm run lint
cd front && npm run build
```

The backend has no `lint` script. A behavior change to auth or lessons also needs a manual API check using a non-production account and safe environment values.

## Documentation update rules

- Update `API_DOCUMENTATION.md` for route, payload, response, auth, validation, or error changes.
- Update `DATABASE.md` for schema, index, persistence, or relationship changes.
- Update `ARCHITECTURE.md` for data-flow, service-boundary, AI-provider, session, or deployment-relevant changes.
- Update `PROJECT_OVERVIEW.md` when implemented user-facing capabilities or project setup changes.
- Add a dated entry to `TASK_HISTORY.md` for material work; revise `TODO.md` when an item is implemented, invalidated, or discovered.
- Keep claims evidence-based. Mark facts that cannot be established from this repository as **UNKNOWN** rather than guessing.
