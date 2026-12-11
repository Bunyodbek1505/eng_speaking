> Historical project notes. The current guest lesson setup and storage behavior are documented in the [README](../README.md) and [API reference](API_DOCUMENTATION.md).

# Project overview

## What is implemented

SpeakingAI is an authenticated English conversation-practice web application. A user can register or sign in, choose a CEFR level, duration, and topic, then run a timed lesson. The client can capture spoken English through a browser speech-recognition implementation or accept typed text. Server replies are shown in chat and read through browser text-to-speech.

The backend supplies level- and role-aware prompts to Groq. If Groq fails or returns an unusable response, the backend creates a local, deterministic reply or help message so an active lesson can continue.

## Implemented capability boundaries

| Capability | Actual status |
| --- | --- |
| Email/password registration and login | Implemented with MongoDB, bcrypt, JWT, and Zod validation |
| Current-user lookup | Implemented at `GET /api/auth/me` |
| Lesson creation and expiry | Implemented; sessions are in server memory only |
| Chat reply generation | Implemented with Groq and a local fallback |
| In-lesson help | Implemented with Groq and a local fallback; help is not appended to lesson context |
| Browser voice input/output | Implemented client-side through browser APIs and microphone permission |
| Last lesson metadata | Stored as one embedded snapshot on the user record; it is not a lesson-history model |
| AI topic generation | Simulated by choosing from a local topic array after a timeout; no API call occurs |
| Tutor directory and lesson history | Static frontend demo data; booking and persisted history are not implemented |
| Dashboard/profile views | Components exist, but their routes are not registered in the active router |
| Voice fluency evaluation | **UNKNOWN / not implemented in inspected source.** The landing-page copy mentions evaluation, but no analysis service or endpoint was found. |

The lesson UI currently always sends `language: "en"` and `role: "teacher"`, even though the backend validates `en`/`ru` and three roles (`teacher`, `friend`, `interviewer`).

## Repository layout

```text
eng_speaking/
├── backend/                  # Express API package
│   ├── app.ts                # Middleware and route mounting
│   ├── index.ts              # Process bootstrap and DB connection attempt
│   ├── config/               # Environment and MongoDB connection
│   ├── controllers/          # HTTP handlers
│   ├── middlewares/          # JWT and per-user rate limiting
│   ├── models/               # Mongoose User model
│   ├── routes/               # Auth and lesson routes
│   ├── services/             # Auth, lessons, Groq, prompts, fallback
│   ├── utils/                # Errors, JWT, hashing, memory store, response helpers
│   └── validation/           # Zod request schemas
├── front/                    # Vite React package
│   └── src/
│       ├── app/router/       # Route definitions and protected route
│       ├── pages/            # Home, login, lesson and dormant page components
│       ├── lib/              # Axios and React Query configuration
│       ├── store/            # localStorage auth store
│       └── providers/        # Error boundary, QueryClient, toast provider
├── docs/                     # Permanent AI-readable project docs
├── .vscode/tasks.json        # Frontend-oriented local development tasks
└── FIXES_UZBEK.md            # Existing project note, not an executable workflow
```

There is no root `package.json`; install and run each package from `backend/` or `front/`.

## Local development

```bash
# Terminal 1
cd backend
npm install
npm run dev

# Terminal 2
cd front
npm install
npm run dev
```

The frontend Vite server is configured with `--host`; the backend listens on `0.0.0.0` using `PORT` or default port `5000`. The frontend resolves a localhost/127.0.0.1 API host to the hostname currently used in the browser, to support access from another device on the local network.

## Environment variables

| Package | Variable | Requirement in code | Notes |
| --- | --- | --- | --- |
| Backend | `NODE_ENV` | Optional; defaults to `development` | Runtime label only in inspected code |
| Backend | `PORT` | Optional; defaults to `5000` | Parsed with `parseInt` |
| Backend | `MONGODB_URI` | Required | Used to connect Mongoose |
| Backend | `JWT_SECRET` | Required | Used to sign and verify JWTs |
| Backend | `JWT_EXPIRES_IN` | Optional; defaults to `7d` | Passed to `jsonwebtoken` |
| Backend | `GROQ_API_KEY` | Required | Used at module initialization for `groq-sdk` |
| Frontend | `VITE_API_BASE_URL` | Required | Public browser configuration; never put a secret in a `VITE_*` value |

`backend/.env.example` documents the required backend variables; `front/.env.example` points to the backend default port. The local checkout ignores `backend/.env`, but GitHub `main` tracks it. `front/.env` is also tracked locally. Ignore rules do not untrack existing files. Because Vite exposes `VITE_*` values to the browser, it must contain only a non-secret API base URL. Exposed credentials need rotation.

## Dependencies and scripts

### Backend

- Runtime: Express, Mongoose, Groq SDK, bcrypt, JSON Web Token, Zod, Helmet, CORS, express-rate-limit, dotenv.
- Scripts: `dev` (`ts-node-dev`), `build` (`tsc`), `test` (build plus Node test runner), `start` (`node dist/index.js`).
- Both `package-lock.json` and `pnpm-lock.yaml` exist. The package manager of record is **UNKNOWN**; do not update both lockfiles casually.
- The dev script uses the declared `ts-node-dev` dependency. Validate the development command in a clean install before relying on it.

### Frontend

- Runtime: React, React Router, TanStack Query, Axios, Sonner, Tailwind, Radix Slot, Lucide.
- Scripts: `dev`, `build`, `lint`, `lint:fix`, `format`, `format:check`, `preview`, and `prepare`.
- Husky’s pre-commit hook runs `npx lint-staged` inside `front/`.

## Tests and delivery workflow

The backend now has a small Node test suite and a CI workflow is prepared locally. Frontend automated tests are not yet present. Builds, frontend linting, and focused manual endpoint/browser checks remain important. See [DEVELOPMENT_RULES.md](DEVELOPMENT_RULES.md) for the required minimum checks.

## Unknowns

- Production deployment, domains, hosting, and reverse-proxy configuration: **UNKNOWN**.
- MongoDB database name, deployed collection state, and data-retention policy: **UNKNOWN**.
- Intended package manager for the backend: **UNKNOWN**.
- CI/CD, release, and automated test strategy: **UNKNOWN**; no configuration was found.
