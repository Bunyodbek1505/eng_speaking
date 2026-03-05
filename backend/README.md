# Backend — eng_speaking API

## Stack
- Node.js · Express 5 · TypeScript
- MongoDB Atlas (Mongoose)
- Zod validation · JWT auth · bcrypt · Helmet · CORS

## `.env` setup

Copy `.env.example` to `.env` and fill in:

```env
PORT=4000
MONGODB_URI=mongodb+srv://<user>:<pass>@cluster0.xxxx.mongodb.net/eng_speaking?retryWrites=true&w=majority
JWT_SECRET=your_long_random_secret
JWT_EXPIRES_IN=7d
```

## Run

```bash
# Install dependencies
pnpm install

# Development (nodemon + ts-node, hot-reload)
pnpm dev

# Production build
pnpm build
pnpm start
```

## Endpoints

| Method | Path | Description |
|--------|------|-------------|
| GET | `/health` | Health check |
| GET | `/api` | API status |
| POST | `/api/auth/start-lesson` | Register or login |

### POST `/api/auth/start-lesson`

**Request body:**
```json
{
  "email": "user@example.com",
  "password": "secret123",
  "name": "Ali"
}
```

**Response (register — first time):**
```json
{
  "ok": true,
  "data": {
    "token": "eyJhbGci...",
    "user": {
      "id": "664abc...",
      "email": "user@example.com",
      "name": "Ali",
      "isNew": true
    }
  }
}
```

**Response (login — existing user):**
```json
{
  "ok": true,
  "data": {
    "token": "eyJhbGci...",
    "user": {
      "id": "664abc...",
      "email": "user@example.com",
      "isNew": false
    }
  }
}
```

**Error response:**
```json
{
  "ok": false,
  "error": {
    "message": "Invalid credentials",
    "code": "INVALID_CREDENTIALS"
  }
}
```

## Using the JWT token

Pass as `Authorization: Bearer <token>` header on protected routes.

## Rate limiting

`POST /api/auth/start-lesson` — max **10 requests / IP / minute**.
