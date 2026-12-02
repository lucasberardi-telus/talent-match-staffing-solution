# Talent Match Staffing Solution

Talent Match is an internal tool for staffing. It shows who is on the bench
(people without a current assignment) and handles resource requests from
projects. This repo holds a Next.js web app and a NestJS API.

## Folder layout

```
frontend/   Next.js app (App Router, TypeScript), runs on port 3000
backend/    NestJS API (TypeScript, Jest), runs on port 3001
```

## Requirements

- Node.js 20.19+ or 22.12+ (built with Node 24)
- npm

## Backend

```bash
cd backend
cp .env.example .env    # PORT, FRONTEND_URL
npm install
npm run start:dev       # http://localhost:3001/health -> {"status":"ok"}
npm run lint
npm test                # unit tests
npm run test:e2e        # e2e tests
npm run build           # output in dist/
```

## Frontend

```bash
cd frontend
cp .env.example .env.local    # NEXT_PUBLIC_API_URL
npm install
npm run dev                   # http://localhost:3000
npm run lint
npm run build
```

Start the backend first so the frontend can reach the API.
