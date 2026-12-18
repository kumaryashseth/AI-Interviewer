# AI Interviewer Backend

Express and Socket.IO API backed by MongoDB.

## Setup

```bash
npm install
cp .env.example .env
npm run dev
```

Environment variables: `MONGO_URI` and `JWT_SECRET` are required. `PORT` defaults to `5000`, `JWT_EXPIRES_IN` defaults to `7d`, and `CLIENT_URL` restricts CORS to a single origin when set.

## Endpoints

| Method | Path | Auth | Description |
| --- | --- | --- | --- |
| GET | `/` | No | API status |
| GET | `/api/health` | No | Health check including database state |
| POST | `/api/auth/register` | No | Register with `name`, `email`, `password` |
| POST | `/api/auth/login` | No | Log in with `email`, `password` |
| GET | `/api/auth/me` | Bearer token | Current user |

Protected routes expect an `Authorization: Bearer <token>` header. Auth responses return `{ user, token }`.
