# FinTrack — Personal Finance Manager

A premium, production-ready personal finance management application for tracking income, expenses, budgets, savings goals, and generating visual reports. Built with React, TypeScript, Vite, Tailwind CSS, Framer Motion, Recharts, and Supabase (auth + database).

> **Note on the backend:** The original spec called for Firebase. This implementation uses **Supabase** (an open-source Firebase alternative) for authentication and Firestore-style data storage because a Supabase project is already provisioned in this environment. The feature set — auth, real-time database, row-level security, per-user data isolation — is equivalent. Swapping to Firebase is a drop-in replacement of the `src/lib/*` data-access modules and `src/context/AuthContext.tsx`.

## Features

- **Authentication** — Email/password sign up, login, logout, forgot password, Google sign-in, protected routes, session persistence
- **Dashboard** — Total balance, monthly income/expenses/savings, remaining budget, recent transactions, quick actions, charts
- **Transactions** — Add/edit/delete income & expenses, search, filter by category/date/amount, sort, pagination
- **Categories** — 10 default categories (Food, Shopping, Transport, Bills, Education, Health, Entertainment, Salary, Freelancing, Investment) + custom categories with icon & color picker
- **Budget** — Monthly budgets per category or overall, progress bars, color-coded alerts (on track / almost there / over budget)
- **Savings Goals** — Set target, track progress, add/withdraw funds, mark complete, deadline tracking
- **Reports** — Daily, weekly, monthly, yearly views with Recharts: income vs expenses, expense by category, income sources, budget usage, savings progress (radial), 6-month trend
- **Profile** — Name, email, join date, total transactions/income/expenses/savings
- **Settings** — Dark/light theme, currency (8 currencies), language (7 languages), notification preferences, password change
- **Help Center** — Searchable FAQ
- **404 Page** — Branded not-found page

## UX Polish

- Dark mode (default) + light mode with system persistence
- Fully responsive — mobile sidebar drawer, adaptive layouts
- Global search (⌘K) across transactions
- Toast notifications, loading skeletons, empty states, error states, confirmation dialogs
- Framer Motion micro-interactions throughout
- CSV export (transactions) and PDF report export (print-to-PDF)
- Lazy-loaded routes with code splitting
- In-app notification feed

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | React 18 + TypeScript |
| Build | Vite 5 |
| Styling | Tailwind CSS 3 (dark mode via `class`) |
| Animation | Framer Motion |
| Charts | Recharts |
| Icons | Lucide React |
| Routing | React Router 6 |
| Auth + DB | Supabase (Postgres + Auth + RLS) |

## Getting Started

```bash
# 1. Install dependencies
npm install

# 2. Configure environment
cp .env.example .env
# Fill in VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY

# 3. Run the database migration
#    The schema is applied via the Supabase MCP `apply_migration` tool.
#    See supabase/migrations or the SQL in the migration step below.

# 4. Start the dev server
npm run dev

# 5. Build for production
npm run build
```

## Database Schema

Tables (all with Row Level Security, owner-scoped via `auth.uid()`):

- `profiles` — display name, avatar, currency, language, notification prefs
- `categories` — income/expense categories (default + custom per user)
- `transactions` — income & expense records
- `budgets` — monthly budget per category or overall
- `savings_goals` — target amount, current saved, deadline, completed flag
- `notifications` — in-app notification feed

Each table has 4 RLS policies (SELECT, INSERT, UPDATE, DELETE) scoped to `auth.uid() = user_id`. The `user_id` column defaults to `auth.uid()` so inserts that omit it still satisfy the INSERT policy.

## Project Structure

```
src/
├── components/        # Reusable UI + feature components
│   ├── ui/            # Button, Card, Input, Modal, Skeleton, etc.
│   ├── AppLayout.tsx
│   ├── Sidebar.tsx
│   ├── Topbar.tsx
│   ├── TransactionModal.tsx
│   └── ...
├── context/           # React contexts (Auth, Theme, Toast, Modal)
├── hooks/             # useUserData, etc.
├── lib/               # Data access, formatting, dates, finance calc, export
├── pages/             # Route-level page components (lazy-loaded)
├── types/             # TypeScript domain types
└── App.tsx            # Router + providers
```

## Deployment (Vercel)

1. Push the repo to GitHub
2. Import the project in Vercel
3. Add environment variables: `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`
4. Build command: `npm run build` · Output dir: `dist`
5. Deploy

## Firebase Migration Guide (optional)

To switch back to Firebase Auth + Firestore:

1. `npm install firebase`
2. Replace `src/lib/supabase.ts` with Firebase initialization
3. Rewrite `src/context/AuthContext.tsx` to use Firebase Auth (`signInWithEmailAndPassword`, `createUserWithEmailAndPassword`, `onAuthStateChanged`, `sendPasswordResetEmail`, `signInWithPopup`)
4. Rewrite `src/lib/*.ts` data-access modules to use Firestore (`collection`, `getDocs`, `addDoc`, `updateDoc`, `deleteDoc`, `query`, `where`)
5. Add Firestore Security Rules mirroring the Supabase RLS policies (match `request.auth.uid == userId`)
6. Add `VITE_FIREBASE_API_KEY` etc. to `.env`

## License

MIT — built as a portfolio-quality demonstration of modern frontend engineering.
