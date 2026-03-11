# Habit & Task Tracker

A full-featured habit and task tracking web app built with Next.js 14, MongoDB, and NextAuth.js. Track daily habits, maintain streaks, manage tasks, and view analytics.

## Features

- **Authentication**: Email/password sign up and sign in (NextAuth.js)
- **Habits**: Create habits with custom colors and frequency (daily/weekly). Log completions and see current/best streaks.
- **Habit calendar**: Heatmap of the last 84 days of completions.
- **Tasks**: Add tasks with priority and due dates. Filter by status (all/active/completed) and sort by priority or due date.
- **Dashboard**: Today’s habits with check-offs, daily score, weekly progress bar, and 7-day completion chart.
- **Analytics**: Consistency score, weekly bar chart, 30-day trend, habit breakdown, and streak leaderboard.
- **Theme**: Dark mode by default with a light mode toggle (stored in `localStorage`).
- **Responsive**: Sidebar on desktop, bottom nav on mobile.

## Setup

1. **Install dependencies**

   ```bash
   npm install
   ```

2. **Environment variables**

   Copy `.env.example` to `.env.local` and set:

   - `MONGODB_URI` – MongoDB connection string (e.g. `mongodb://localhost:27017/habit-tracker` or MongoDB Atlas URI)
   - `NEXTAUTH_URL` – App URL (e.g. `http://localhost:3000`)
   - `NEXTAUTH_SECRET` – Random secret (e.g. `openssl rand -base64 32`)

3. **Run the app**

   ```bash
   npm run dev
   ```

   Open [http://localhost:3000](http://localhost:3000). You’ll be redirected to `/login`; use “Sign up” to create an account.

## Scripts

- `npm run dev` – Start dev server
- `npm run build` – Production build
- `npm run start` – Start production server
- `npm run lint` – Run ESLint

## Tech stack

- **Next.js 14** (App Router)
- **Tailwind CSS**
- **MongoDB** + **Mongoose**
- **NextAuth.js** (credentials)
- **Recharts**
- **Lucide React**
- **date-fns**
