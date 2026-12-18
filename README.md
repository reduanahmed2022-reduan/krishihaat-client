# KrishiHaat Client

Frontend web app for KrishiHaat — a crop pre-order platform connecting farmer groups (operators) with buyers in Bangladesh.

## Overview

- Next.js (App Router) + TypeScript + Tailwind CSS v4
- Better Auth client integration (email/password + Google sign-in)
- Role-aware dashboards for User, Operator, and Admin
- Public marketplace pages (home, batches, batch details, about, AI assistant)
- SSLCommerz payment redirect flow (server-initiated)
- Responsive, accessible UI with a consistent premium design system

## Tech Stack

- Next.js 16 (App Router), React 19, TypeScript
- Tailwind CSS v4
- Better Auth React client
- Lucide icons, Sonner toasts

## Setup / Run

1. Install dependencies:
   ```bash
   npm install
   ```
2. Create `krishihaat-client/.env.local` from `.env.example` and fill values locally (never commit `.env.local`).
3. Run development server:
   ```bash
   npm run dev
   ```
4. Production build:
   ```bash
   npm run build
   npm start
   ```
5. Lint:
   ```bash
   npm run lint
   ```

## Environment Variables (names only)

Configure these in `krishihaat-client/.env.local` (values must not be committed):

- `NEXT_PUBLIC_API_URL` (server API base URL)
- `NEXT_PUBLIC_SITE_URL` (client site URL)

Do **not** put Gemini API keys or payment gateway secrets in the client. Gemini is called through the server API.

## Key Routes / Pages

### Public
- `/` — Home (hero, how it works, crop categories, upcoming harvests, trust/impact, CTA)
- `/batches` — Browse batches (search/filter/sort)
- `/batches/:id` — Batch details + pre-order flow
- `/about` — About / mission / how it works
- `/ai-assistant` — KrishiHaat Harvest Assistant (buyer-only, calls server `POST /api/ai/harvest-assistant`)
- `/login` — Login
- `/register` — Register
- `/payment/success`, `/payment/fail`, `/payment/cancel` — Payment result pages
- `not-found` — 404 page

### Dashboards (protected by role)
- `/dashboard/profile` — Profile (all roles)
- `/dashboard/my-orders` — User orders
- `/dashboard/payments` — User payments
- `/dashboard/operator` — Operator overview
- `/dashboard/operator/batches` — Operator batch management
- `/dashboard/operator/orders` — Operator order management
- `/dashboard/admin` — Admin overview
- `/dashboard/admin/users` — Admin user management
- `/dashboard/admin/crops` — Admin crop management
- `/dashboard/admin/batches` — Admin batch management
- `/dashboard/admin/payments` — Admin payment monitoring

## Auth / API Integration Notes

- The client uses Better Auth for session/sign-in/sign-up/sign-out and Google social sign-in.
- API requests use `NEXT_PUBLIC_API_URL` and include credentials for cookie-based auth.
- Role-based dashboard access is enforced in UI and backed by server-side authorization.
- Payment initiation is requested from the server; the client redirects to the gateway URL returned by the server.

## Deployment Preparation (no deployment performed)

- Can be deployed to Vercel or another Node/Next-compatible host.
- Set `NEXT_PUBLIC_API_URL` and `NEXT_PUBLIC_SITE_URL` in the deployment environment.
- Ensure server `CLIENT_URL`/trusted origins include the deployed client URL.
- Run `npm run build` before deployment.
- No live deployment was performed and no live URL is claimed.

## Known Limitations / Pending Manual Steps

- Real SSLCommerz sandbox end-to-end flow remains **UNTESTED/BLOCKED** until server-side SSLCommerz Store ID/Password are configured.
- Google sign-in requires valid Google OAuth credentials and correct origin/redirect setup.
- Live URLs / GitHub repo links / credentials are intentionally not included.

## Image / Content Notes

- UI uses real photography (Unsplash, Unsplash License) for marketplace/farm/crop visuals where appropriate.
- Seeded crop/batch images and their source/licence are documented in `krishihaat-server/README.md`.
- No fake awards, fake reviews, fake customer counts, or lorem ipsum placeholder marketing claims are used.
