# SERENITY – AI-Enabled Student Mental Health Support System

Full-stack demo app with:
- React + Vite frontend (Tailwind glassmorphism, Framer Motion)
- Node + Express backend (JWT auth, MongoDB/Mongoose)
- OpenAI-powered supportive chatbot (no medical advice)

## Prerequisites
1. Node.js 18+
2. MongoDB running locally (or provide `MONGODB_URI`)
3. An OpenAI API key

## Configure environment

### Backend
1. Copy `server/.env.example` to `server/.env`
2. Set:
   - `MONGODB_URI`
   - `JWT_SECRET`
   - `OPENAI_API_KEY`

### Frontend
1. Copy `client/.env.example` to `client/.env`
2. Set `VITE_API_URL` if needed.

## Run locally

### 1) Start backend
```powershell
cd "server"
npm install
npm run dev
```

Backend runs at `http://localhost:5000` by default.

### 2) Start frontend
```powershell
cd "client"
npm install
npm run dev
```

Open the URL printed by Vite (typically `http://localhost:5173`).

## API Routes
Base URL: `http://localhost:5000`

### Auth
- `POST /api/auth/register`
- `POST /api/auth/login`

### User
- `GET /api/user/profile` (JWT protected)

### Mood
- `POST /api/mood` (JWT protected)
- `GET /api/mood/history` (JWT protected)

### Self-Assessment
- `POST /api/assessment/submit` (JWT protected)
- `GET /api/assessment/history` (JWT protected)

### Chat (AI)
- `POST /api/chat`
  - Optional JWT: authenticated users have chat saved to MongoDB; anonymous chat does not associate with a user.

### Support
- `GET /api/counselors`
- `POST /api/book-session` (JWT protected)

## Quick cURL examples

### Register
```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Asha","email":"asha@example.com","password":"password123","anonymous":false}'
```

### Login
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"asha@example.com","password":"password123"}'
```

### Chat (authenticated or anonymous)
```bash
curl -X POST http://localhost:5000/api/chat \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_JWT" \
  -d '{"message":"I feel overwhelmed today.","history":[]}'
```

### Self-assessment submit
```bash
curl -X POST http://localhost:5000/api/assessment/submit \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_JWT" \
  -d '{"category":"stress","score":14}'
```

## Notes
- Passwords are hashed with `bcrypt`.
- JWT protects mood + support booking + profile endpoints.
- The AI prompt is:
  "You are a supportive mental health assistant for students. Be empathetic, calm, and helpful. Do not give medical advice."

