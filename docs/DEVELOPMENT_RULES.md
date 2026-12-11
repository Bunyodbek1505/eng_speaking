> Historical project notes. The current guest lesson setup and storage behavior are documented in the [README](../README.md) and [API reference](API_DOCUMENTATION.md).

# Development rules

## Scope and repository hygiene

1. Start by reading `AI_CONTEXT.md` and the document relevant to the task. Then inspect only the source execution path involved.
2. Check `git status --short` and the targeted diff before editing. Preserve pre-existing changes.
3. Do not modify `node_modules`, `dist`, generated Vite cache, lockfiles, or `.env` files unless the task explicitly requires it.
4. This repo has separate `backend/` and `front/` packages and no root package manifest. Run commands from the package being changed.
5. Do not claim a UI feature is implemented until its route, client call, backend path, and persistence behavior have been verified.

## Backend rules

- Add request-body validation in `backend/validation/` using Zod.
- Keep routes declarative: mount middleware and call controllers. Keep controllers thin: validate, invoke a service, use `ok`/`fail`, forward unexpected errors with `next`.
- Put business logic in `backend/services/`; do not duplicate it in controllers.
- Preserve the response envelopes: successful calls use `{ ok: true, data }`; errors use `{ ok: false, error: { message, code } }`.
- Apply `authenticate` before any protected service access. Preserve session owner checks in lesson services.
- Do not bypass `memoryStore` session expiry, eight-turn context cap, or fallback reply path without an explicit design change.
- Add rate limiting intentionally for new expensive or abuse-prone endpoints and document it in `API_DOCUMENTATION.md`.
- Follow existing backend formatting in edited files: TypeScript strict mode, double quotes, and semicolons.

## Frontend rules

- Use the `@/` alias for source imports when appropriate.
- Make network calls through `front/src/lib/http.ts`; do not create a competing Axios/fetch configuration.
- Keep JWT interaction in `authStore` and preserve the interceptor’s 401 cleanup/redirect behavior unless changing auth deliberately.
- Keep lesson API calls in `pages/lessonPage/api/lesson.ts` and lesson UI/session state in its hooks.
- Treat browser speech APIs as optional platform capabilities. Preserve compatibility checks, secure-context requirement, permission handling, and TTS/STT coordination.
- Match frontend formatting: single quotes, semicolons, 100-column Prettier width, and Tailwind class sorting through the configured Prettier plugin.

## Security and configuration rules

- Never disclose secrets from local environment files, logs, commits, API responses, screenshots, or documentation.
- `MONGODB_URI`, `JWT_SECRET`, and `GROQ_API_KEY` are required backend secrets. `VITE_API_BASE_URL` is public browser configuration, not a secret.
- Do not put private values in any `VITE_*` variable; Vite bundles them into client code.
- If changing CORS, JWT expiry, password handling, auth response bodies, or error messages, review both security implications and client behavior.
- Do not expose `passwordHash` in a response. The current `/me` query excludes it explicitly.

## Verification rules

Run the smallest relevant commands first, then the package-level checks affected by the change:

```bash
cd backend && npm run build
cd front && npm run lint
cd front && npm run build
```

There is no automated test command at this baseline. For API changes, manually verify valid input, validation failure, missing/invalid token, ownership failure where applicable, expiry behavior, and rate-limit behavior where practical. For voice changes, manually check a secure-origin browser with microphone permission and a typed-message fallback.

Record commands run and their results in the handoff. Do not say tests passed when only a build or lint command ran.

## Documentation rules

- Update docs in the same change when implementation contracts move.
- Add a concise dated `TASK_HISTORY.md` entry for material work.
- Keep `TODO.md` focused on evidence-backed next work; remove or mark completed items only after verification.
- Write `UNKNOWN` when the repository does not establish a fact. Never fill a gap with a plausible endpoint, database field, deployment choice, or feature.
