# KrishiHaat Client

Frontend web app for **KrishiHaat** — a farm-to-home harvest pre-order platform connecting verified farmer groups (operators) with buyers in Bangladesh.

## Project Overview

KrishiHaat client is a Next.js (App Router) application for browsing harvest batches, registering/logging in users, placing pre-orders, following payment redirects, using the AI Harvest Assistant, and managing role-based dashboards (buyer/operator/admin).

- **Student Live URL:** PENDING — Student deployment not completed.
- **Instructor Demo:** https://krishihaat.vercel.app (instructor demo project, not this student's deployment)
- **Client Repository:** https://github.com/reduanahmed2022-reduan/krishihaat-client
- **Server Repository:** https://github.com/reduanahmed2022-reduan/krishihaat-server

## Admin Demo Credentials (Submission)

- **Admin Login URL:** PENDING
- **Admin Email:** PENDING — Dedicated demo account required
- **Admin Password:** PENDING — Configure securely after deployment

No real production admin credentials, passwords, tokens, or secrets are documented here.

## Technology Stack

- **Framework:** Next.js 15 (App Router), React 19, TypeScript
- **Styling/UI:** Tailwind CSS 3, custom UI components, Lucide icons
- **Auth Client:** Better Auth React client
- **Forms/Validation:** React Hook Form + Zod + `@hookform/resolvers`
- **Charts/UX:** Recharts, Framer Motion, Sonner toasts

## Frontend Architecture

```text
src/
  app/                      # Next.js App Router pages/layouts
    (auth)/                 # Login/Register
    (site)/                 # Public pages (home, batches, about, AI, payment)
    dashboard/              # Role-protected dashboard routes
  components/               # UI, layout, forms, dashboard, batch, providers
  lib/                      # API/auth/query helpers
  types/                    # Shared frontend types
public/                     # Static assets and crop images
scripts/                    # Dev helper scripts
tests/                      # Node-based regression tests
```

## Key Features (Verified in Implementation)

- Better Auth client integration (email/password + Google sign-in flow)
- Role-aware UI for buyer (`user`), operator, and admin
- Public crop/batch browsing with batch details and pre-order flow
- Search, filtering, sorting, and pagination on harvest batch listing (server-backed query params)
- Operator/farmer batch management views and order visibility
- Pre-order flow that requests order/payment initialization from backend
- SSLCommerz redirect-based payment flow (client redirects to server-provided gateway URL)
- Payment result pages (success/fail/cancel/pending)
- Buyer order and payment history pages
- Admin dashboard pages for crops, users, batches, and transactions
- AI Harvest Assistant page (calls backend Gemini endpoint; no Gemini key in client)
- Responsive layout for public and dashboard pages

**Note:** External integrations (Google OAuth, deployed backend, SSLCommerz sandbox/live) depend on correct environment/configuration and are not all externally verified in this workspace.

## Actual Application Routes

### Public Routes
- `/` — Home
- `/batches` — Harvest batch listing (search/filter/sort/pagination)
- `/batches/[id]` — Batch details + pre-order flow
- `/about` — About / How it works
- `/ai-assistant` — AI Harvest Assistant
- `/login` — Login
- `/register` — Register
- `/payment/success` — Payment success page
- `/payment/fail` — Payment fail page
- `/payment/cancel` — Payment cancel page
- `/payment/pending` — Payment pending/review page
- `not-found` — 404 page

### Dashboard / Protected Routes

#### Shared
- `/dashboard` — Dashboard entry/redirect
- `/dashboard/profile` — Profile page (all logged-in roles)

#### User (Buyer)
- `/dashboard/user` — User overview
- `/dashboard/user/orders` — My orders
- `/dashboard/user/orders/details` — User order details (query-based)
- `/dashboard/user/payments` — Payment history

#### Operator
- `/dashboard/operator` — Operator overview
- `/dashboard/operator/add-batch` — Add harvest batch
- `/dashboard/operator/my-batches` — My batches
- `/dashboard/operator/my-batches/[id]` — Batch orders/details for a batch
- `/dashboard/operator/orders` — Operator orders
- `/dashboard/operator/orders/details` — Operator order details (query-based)

#### Admin
- `/dashboard/admin` — Admin overview
- `/dashboard/admin/crops` — Manage crops
- `/dashboard/admin/users` — Manage users/operators
- `/dashboard/admin/batches` — Manage/review batches
- `/dashboard/admin/transactions` — Transactions/payments

## Installation Instructions

1. Open terminal in `krishihaat-client`.
2. Install dependencies:
   ```bash
   npm install
   ```
3. Create `.env.local` from `.env.example` and fill values locally (do not commit `.env.local`).
4. Start development server:
   ```bash
   npm run dev
   ```

## Environment Variables

Configure in `krishihaat-client/.env.local` (values must never be committed).

| Variable | Purpose | Required | Used by |
|---|---|---|---|
| `NEXT_PUBLIC_API_URL` | Backend API base URL (e.g. `http://localhost:5001`) | Yes | API/auth client requests |
| `NEXT_PUBLIC_SITE_URL` | Frontend site URL (e.g. `http://localhost:3000`) | Recommended | Site URL/config usage |

**Notes:**
- Do **not** put Gemini API keys or payment gateway secrets in the client.

## NPM Packages Used

### Runtime Dependencies
- `@hookform/resolvers` — Zod resolver for React Hook Form
- `better-auth` — Better Auth React client integration
- `framer-motion` — UI animations/transitions
- `lucide-react` — Icon library
- `next` — Next.js framework
- `react` — React library
- `react-dom` — React DOM renderer
- `react-hook-form` — Form state/validation handling
- `recharts` — Dashboard charts
- `sonner` — Toast notifications
- `zod` — Schema validation

### Development Dependencies
- `@types/node` — Node.js TypeScript types
- `@types/react` — React TypeScript types
- `@types/react-dom` — React DOM TypeScript types
- `autoprefixer` — PostCSS autoprefixing
- `eslint` — Linting
- `eslint-config-next` — Next.js ESLint config
- `postcss` — CSS processing
- `tailwindcss` — Tailwind CSS framework
- `typescript` — TypeScript compiler

## Development and Production Commands

From `krishihaat-client/package.json`:

- `npm run dev` — Start Next.js dev server (runs `predev` port check first)
- `npm run build` — Production build
- `npm start` — Start production server
- `npm run lint` — Next.js lint
- `npm run typecheck` — TypeScript type check (`tsc --noEmit`)

### Test Command (Node test runner)
- `node --test tests/*.mjs` (regression tests for UI logic/route expectations in this repo)

## Backend API Connection

- The client reads `NEXT_PUBLIC_API_URL` (fallback defaults to `http://localhost:5001` in code).
- API helpers send requests to the backend and include credentials for cookie-based auth.
- Better Auth client uses the same backend base URL and `credentials: 'include'`.

## Authentication Configuration

- Better Auth React client is configured in `src/lib/auth-client.ts`.
- Login/register pages use Better Auth email/password flows; Google sign-in is available in UI.
- Session state is consumed via `authClient.useSession()` in providers/components.
- Role-based dashboard access is enforced in UI and backed by server-side authorization.

## Payment Flow (Client)

1. Buyer submits a pre-order from batch details.
2. Client calls backend order endpoint (`POST /api/orders`) to create pending order and initialize SSLCommerz.
3. Backend returns a gateway URL; client redirects the browser to SSLCommerz.
4. SSLCommerz returns to server callback endpoints; client result pages (`/payment/success`, `/payment/fail`, `/payment/cancel`, `/payment/pending`) display status based on backend-verified order/payment state.

**Important:** Real SSLCommerz sandbox end-to-end flow is **not verified** in this workspace. No production payment success is claimed.

## Deployment Instructions (Student Deployment Pending)

Student deployment has not been completed. If deploying:

1. Deploy backend first and confirm public API URL + CORS/trusted origins.
2. Deploy client (e.g., Vercel/Node host).
3. Set `NEXT_PUBLIC_API_URL` and `NEXT_PUBLIC_SITE_URL` in deployment environment.
4. Ensure backend `CLIENT_URL`/trusted origins include deployed client URL.
5. Run `npm run build` before deployment.
6. Verify login/session, protected dashboard reloads, order flow, and payment return pages on deployed URLs.

## Known Limitations / Unverified Items

- **Student Live URL:** PENDING — Student deployment not completed.
- **Admin demo credentials (student submission):** PENDING.
- Real SSLCommerz sandbox end-to-end flow remains **UNTESTED/BLOCKED** until backend SSLCommerz credentials and callback reachability are configured/verified.
- Google sign-in requires valid Google OAuth credentials and correct origin/redirect setup.
- Deployed production behavior (CORS, private-route reload on deployed domain, SSLCommerz callbacks on deployed server) is externally unverified until student deployment is completed.

## Repositories
- Client: https://github.com/reduanahmed2022-reduan/krishihaat-client
- Server: https://github.com/reduanahmed2022-reduan/krishihaat-server
