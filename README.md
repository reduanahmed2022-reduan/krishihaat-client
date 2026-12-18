# KrishiHaat Client

Frontend web app for KrishiHaat â€” a crop pre-order platform connecting farmer groups (operators) with buyers in Bangladesh.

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
- `/` â€” Home (hero, how it works, crop categories, upcoming harvests, trust/impact, CTA)
- `/batches` â€” Browse batches (search/filter/sort)
- `/batches/:id` â€” Batch details + pre-order flow
- `/about` â€” About / mission / how it works
- `/ai-assistant` â€” KrishiHaat Harvest Assistant (buyer-only, calls server `POST /api/ai/harvest-assistant`)
- `/login` â€” Login
- `/register` â€” Register
- `/payment/success`, `/payment/fail`, `/payment/cancel` â€” Payment result pages
- `not-found` â€” 404 page

### Dashboards (protected by role)
- `/dashboard/profile` â€” Profile (all roles)
- `/dashboard/my-orders` â€” User orders
- `/dashboard/payments` â€” User payments
- `/dashboard/operator` â€” Operator overview
- `/dashboard/operator/batches` â€” Operator batch management
- `/dashboard/operator/orders` â€” Operator order management
- `/dashboard/admin` â€” Admin overview
- `/dashboard/admin/users` â€” Admin user management
- `/dashboard/admin/crops` â€” Admin crop management
- `/dashboard/admin/batches` â€” Admin batch management
- `/dashboard/admin/payments` â€” Admin payment monitoring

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

## Repositories
- Client: https://github.com/reduanahmed2022-reduan/krishihaat-client
- Server: https://github.com/reduanahmed2022-reduan/krishihaat-server

## Image / Content Notes

- UI uses real photography (Unsplash, Unsplash License) for marketplace/farm/crop visuals where appropriate.
- Seeded crop/batch images and their source/licence are documented in `krishihaat-server/README.md`.
- No fake awards, fake reviews, fake customer counts, or lorem ipsum placeholder marketing claims are used.

