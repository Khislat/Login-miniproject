# Clinic Login Platform

Modern clinic onboarding and member login experience built with NestJS, Supabase, and a Vite + React frontend.

## Project Layout

- `backend/` – NestJS API for clinic signup and member login.
- `frontend/` – Vite/Tailwind-inspired React UI for signup and login flows.

## Backend (NestJS + Supabase)

### Requirements

1. Create the Supabase tables using `backend/supabase/schema.sql`.
2. Set environment variables (service-role key required to insert credentials):
   - `SUPABASE_URL`
   - `SUPABASE_SERVICE_ROLE_KEY`
   - `PORT` (optional, defaults to 3000)

> Create a `.env` file in `backend/` with the values above.

### Install & Run

```bash
cd backend
npm install
npm run start:dev
```

### API Overview

- `POST /clinic/signup`
  - Body: `{ name, email, phone?, address? }`
  - Action: creates clinic record and auto-provisions owner, staff, worker members with random IDs/passwords.
  - Response: `{ clinic: { id, name, email }, members: [{ role, memberId, password }, ...] }`
- `POST /auth/login`
  - Body: `{ clinicId, memberId, password }`
  - Action: validates credentials against Supabase, returns success payload.
  - Response: `{ message: "U successfully login", clinic: {...}, member: {...} }`

Passwords are hashed with SHA-256 before persisting. Plaintext values are returned once on signup so the clinic can distribute them securely.

## Frontend (Vite + React)

### Environment

Set the backend URL in `frontend/.env.local`:

```
VITE_API_BASE_URL=http://localhost:3000
```

### Install & Run

```bash
cd frontend
npm install
npm run dev
```

The UI provides:

- Clinic signup with modern gradient layout and immediate credential display.
- Member login with friendly success feedback (`"U successfully login"`).
- Notification handling for errors/success.

## Testing the Flow

1. Start the backend (`npm run start:dev`) and frontend (`npm run dev`).
2. In the UI, submit the clinic signup form.
3. Copy the generated clinic ID, member IDs, and passwords.
4. Use the login form with one of the credentials to verify `"U successfully login"` message.

## Notes

- Supabase service role key must stay server-side; never expose it in the frontend.
- Customize styling or integrate your design system by editing `frontend/src/App.css` and component styles.
- Extend the backend with Supabase Row Level Security (RLS) policies before deploying to production.
