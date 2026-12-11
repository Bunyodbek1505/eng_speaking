# Lesson API

The default local API is `http://localhost:5000/api`. `GET /health` reports server health. Guest lesson routes share a limit of 30 requests per IP per minute. Start a lesson without credentials. For message, help and end, send its token as `Authorization: Bearer <lessonToken>`. Keep the token in memory.

### `POST /api/lessons/start`

Creates an in-memory lesson session and returns an opener.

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
    "lessonToken": "<private-lesson-token>",
    "sessionId": "<uuid>",
    "expiresAt": "<ISO-8601 timestamp>",
    "opener": "Hi! Let's talk about …"
  }
}
```

Possible application errors: `422 VALIDATION_ERROR`.

### `POST /api/lessons/:sessionId/message`

Sends one learner message and receives one normal-mode AI reply. The route is limited to 30 requests per IP per minute.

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

Possible application errors: `403 FORBIDDEN`, `404 SESSION_NOT_FOUND`, `410 SESSION_EXPIRED`, `422 VALIDATION_ERROR`, `429 RATE_LIMIT`.

### `POST /api/lessons/:sessionId/help`

Requests a concise help response. The route has the same 30-per-minute IP limit as message requests. The optional `stuckOn` string may be at most 500 characters.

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

Possible application errors: `403 FORBIDDEN`, `404 SESSION_NOT_FOUND`, `410 SESSION_EXPIRED`, `422 VALIDATION_ERROR`, `429 RATE_LIMIT`.

### `POST /api/lessons/:sessionId/end`

Deletes the in-memory session. Ending a missing session succeeds; ending a session that belongs to another user fails.

No request body is required.

Success: `200`

```json
{ "ok": true, "data": null }
```

Possible application errors: `403 FORBIDDEN`.
