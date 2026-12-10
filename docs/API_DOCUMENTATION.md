# API documentation

## Base behavior

The frontend composes requests relative to `VITE_API_BASE_URL`. Backend routes below are expressed as absolute API paths.

Success responses use:

```json
{ "ok": true, "data": {} }
```

Application and validation errors use:

```json
{ "ok": false, "error": { "message": "...", "code": "..." } }
```

All request bodies are JSON. The Express app installs Helmet, `cors()` with no custom options, and `express.json()`.

## Public operational endpoints

| Method | Path | Authentication | Success response |
| --- | --- | --- | --- |
| `GET` | `/health` | None | `{ ok: true, data: { status: "healthy" } }` |
| `GET` | `/api` | None | `{ ok: true, data: { message: "API is running" } }` |

## Authentication endpoints

### `POST /api/auth/register`

Creates an account, records `lastLoginAt`, and returns an access token. Limited to 10 requests per IP per minute.

Request:

```json
{
  "email": "learner@example.com",
  "password": "at-least-six-characters",
  "name": "Learner Name"
}
```

Validation: valid email; password at least 6 characters; name 1–80 characters.

Success: `201`

```json
{
  "ok": true,
  "data": {
    "token": "<jwt>",
    "user": { "id": "<mongo-id>", "email": "learner@example.com", "name": "Learner Name" }
  }
}
```

Possible application errors: `422 VALIDATION_ERROR`, `409 EMAIL_TAKEN`, `409 DUPLICATE_EMAIL`, `429 RATE_LIMIT`.

### `POST /api/auth/login`

Authenticates an existing user, updates `lastLoginAt`, and returns a new JWT. Limited to 10 requests per IP per minute.

Request:

```json
{ "email": "learner@example.com", "password": "password" }
```

Validation: valid email and non-empty password.

Success: `200`, using the same token/user data shape as registration.

Possible application errors: `422 VALIDATION_ERROR`, `401 INVALID_CREDENTIALS`, `429 RATE_LIMIT`.

### `GET /api/auth/me`

Returns the authenticated user’s public account data.

Required header:

```http
Authorization: Bearer <jwt>
```

Success: `200`

```json
{
  "ok": true,
  "data": { "id": "<mongo-id>", "email": "learner@example.com", "name": "Learner Name" }
}
```

Possible application errors: `401 UNAUTHORIZED`, `404 NOT_FOUND`.

## Lesson endpoints

All lesson routes require a valid Bearer JWT. The authenticated JWT subject must own the session for message, help, and end operations.

### `POST /api/lessons/start`

Creates an in-memory lesson session and returns an opener. When MongoDB is currently connected, it asynchronously writes `lastLessonMeta`; session creation itself does not require that write to finish.

Request:

```json
{
  "language": "en",
  "level": "A2",
  "role": "teacher",
  "topic": "Ordering food at a restaurant",
  "durationMin": 15
}
```

Validation:

| Field | Allowed value |
| --- | --- |
| `language` | Practice language: `en`, `uz`, `ru`, `tr` or `ko` |
| `helpLanguage` | Optional explanation language using the same codes. Defaults to `uz`. |
| `level` | `A1`, `A2`, `B1`, `B2`, `C1`, `C2` |
| `role` | `teacher`, `friend`, `interviewer` |
| `topic` | String 2–200 characters |
| `durationMin` | Integer 1–60 |

Success: `201`

```json
{
  "ok": true,
  "data": {
    "sessionId": "<uuid>",
    "expiresAt": "<ISO-8601 timestamp>",
    "opener": "Hi! Let's talk about …"
  }
}
```

Possible application errors: `401 UNAUTHORIZED`, `422 VALIDATION_ERROR`.

### `POST /api/lessons/:sessionId/message`

Sends one learner message and receives one normal-mode AI reply. The route is limited to 30 requests per authenticated user per minute.

Request:

```json
{ "text": "I would like a vegetarian meal, please." }
```

`text` must be 1–2,000 characters.

Success: `200`

```json
{ "ok": true, "data": { "reply": "...", "mode": "normal" } }
```

The service calls Groq first and falls back to local response generation on provider failure or a repeated reply/question condition.

Possible application errors: `401 UNAUTHORIZED`, `403 FORBIDDEN`, `404 SESSION_NOT_FOUND`, `410 SESSION_EXPIRED`, `422 VALIDATION_ERROR`, `429 RATE_LIMIT`.

### `POST /api/lessons/:sessionId/help`

Requests a concise help response. The route has the same 30-per-minute authenticated-user limit as message requests. The optional `stuckOn` string may be at most 500 characters.

Request:

```json
{ "stuckOn": "What do you usually order?" }
```

An empty object requests general help. To translate a particular tutor reply, send `{"action":"translate","text":"차 한 잔 주세요."}`. Use `"explain"` to explain an expression at the lesson’s CEFR level. Both actions use the session’s help language and accept up to 4,000 characters. If the practice and help languages match, translation returns the original text. When the provider is unavailable, these two actions return HTTP 503 with code `COACHING_UNAVAILABLE`. General help retains its local fallback.

Success: `200`

```json
{ "ok": true, "data": { "helpText": "...", "mode": "help" } }
```

The response is not stored in the in-memory lesson context.

Possible application errors: `401 UNAUTHORIZED`, `403 FORBIDDEN`, `404 SESSION_NOT_FOUND`, `410 SESSION_EXPIRED`, `422 VALIDATION_ERROR`, `429 RATE_LIMIT`.

### `POST /api/lessons/:sessionId/end`

Deletes the in-memory session. Ending a missing session succeeds; ending a session that belongs to another user fails. If MongoDB is connected, the service asynchronously updates the caller’s `lastLessonMeta.endedAt`.

No request body is required.

Success: `200`

```json
{ "ok": true, "data": null }
```

Possible application errors: `401 UNAUTHORIZED`, `403 FORBIDDEN`.

## Shared error behavior

| Status | Code / condition | Source |
| --- | --- | --- |
| `401` | `UNAUTHORIZED` | Missing/non-Bearer, invalid, or expired JWT |
| `403` | `FORBIDDEN` | Session exists but is owned by a different JWT subject |
| `404` | `NOT_FOUND` | Authenticated `/me` user not found |
| `404` | `SESSION_NOT_FOUND` | No matching in-memory session for message/help |
| `409` | `EMAIL_TAKEN` | Registration finds normalized email first |
| `409` | `DUPLICATE_EMAIL` | Mongo duplicate key reaches global handler |
| `410` | `SESSION_EXPIRED` | Session expires during message/help validation |
| `422` | `VALIDATION_ERROR` | Zod body validation failure |
| `429` | `RATE_LIMIT` | Auth or message/help limit exceeded |
| `500` | `INTERNAL_ERROR` | Unhandled exception; current implementation returns its Error message |

The error-handler behavior and every endpoint above describe current code. Do not infer CRUD, tutor booking, lesson history, user update, password reset, or AI-topic-generation endpoints: none are implemented.
