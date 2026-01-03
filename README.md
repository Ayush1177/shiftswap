# ShiftSwap (MVP)

A niche, portfolio-grade full-stack web app for part-time/hospitality workers to **offer shifts** and **swap/claim** them within a team.

## Stack
- Next.js (App Router) + TypeScript
- Tailwind CSS
- Prisma + SQLite (local-first)
- Cookie-based sessions (DB-backed)

## Features (MVP)
- Sign up / login (email + password, hashed)
- Create team / join team via invite code
- Roles: Admin, Member
- Post shifts to board
- Members request to take a shift
- Admin approves/denies requests (approval assigns the shift)
- Availability toggles for next 14 days

## Run locally
```bash
npm install
cp .env.example .env
npx prisma db push
npm run seed
npm run dev
```

Demo accounts:
- admin@demo.test / Password123!
- member@demo.test / Password123!
Invite code: JOIN-DEMO
