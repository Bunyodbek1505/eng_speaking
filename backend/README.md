# English Speaking API

The backend uses Node.js, TypeScript, Express, MongoDB/Mongoose and Groq. See the [root README](../README.md) for setup and current limitations.

Copy `.env.example` to `.env` and supply a development MongoDB URI, a unique JWT secret and a Groq API key. The default port is 5000. Environment files contain private credentials and must not be committed.

From `backend/` run `npm ci` and `npm run dev`. For a compiled server use `npm run build` followed by `npm start`. Run `npm test` for the backend tests.

The server exposes `GET /health`, `GET /api`, `POST /api/auth/register`, `POST /api/auth/login` and `GET /api/auth/me`. Lessons use authenticated POST requests to `/api/lessons/start`, `/api/lessons/:sessionId/message`, `/api/lessons/:sessionId/help`, and `/api/lessons/:sessionId/end`. Send the JWT in the `Authorization: Bearer <token>` header for protected endpoints.

Active lessons are stored in process memory; a restart discards them. Conversation text is sent to Groq for generated replies. The backend has per-IP rate limits on registration and login, and per-user limits on lesson message and help requests.
