# BezosStudy — Phase 2

Smart PDF study hub built with **React + Vite + TypeScript + Tailwind CSS + Supabase + pdf.js**.

## Phase 2 Features Included

1. **Accounts (Supabase Auth)**
   - Sign up, log in, log out, forgot password, and password recovery reset flow (`/auth`).
   - Profile page (`/profile`) with **name**, **school**, **level**, and **avatar** (8 presets or custom image URL).
   - Auth-gated PDF uploads and leaderboard participation.
   - Automatic **Demo Mode** when `.env` Supabase keys are empty or placeholder values so the app runs immediately with localStorage persistence and sample data.

2. **PDF Upload & Browser Study Generator**
   - Drag-and-drop upload page (`/upload`), **PDF only**, **max 10 MB**.
   - Mandatory checkbox: **"I have rights to upload this PDF."** (enforced in both UI and Postgres `CHECK` + RLS policy).
   - Uploads files to private Supabase Storage bucket **`pdfs`** under `<user_id>/<timestamp>-<filename>`.
   - List, open (signed URL), study, and delete your PDFs.
   - Browser-side text extraction using **pdf.js** (worker bundled locally via Vite `?url` import).
   - Generates a **Summary page**, **interactive Flashcards**, and a **10-question Quiz** using keyword extraction.
   - Clean async plug-in function `generateQuizFromText(text, options)` in [`src/lib/studyGenerator.ts`](./src/lib/studyGenerator.ts) ready for Gemini API integration.

3. **Leaderboard & Points System**
   - Points rules:
     - **+10** per correct answer
     - **+50** for finishing a quiz
     - **+20** daily streak bonus (awarded once per day when completing a quiz)
   - Leaderboard page (`/leaderboard`) with **This Week** and **All Time** tabs, top-3 podium, rank, avatar, name, school, streak, and points.
   - Highlights **your own position** both in a pinned summary card and inside the table.
   - Scores are stored in `profiles` and `quiz_results`.

---

## Quick Start

```bash
npm install
npm run dev
```

Without Supabase keys configured, the app launches in **Demo Mode** with a pre-seeded leaderboard, a demo student account (`alex@bezosstudy.demo`), and a sample study PDF.

---

## Connecting Supabase

1. Create a project at [supabase.com](https://supabase.com).
2. Open **SQL Editor → New Query**, paste the entire contents of [`supabase/schema.sql`](./supabase/schema.sql), and click **Run**.
   This creates:
   - Tables: `public.profiles`, `public.pdfs`, `public.quiz_results`
   - Auto-profile trigger on `auth.users` signup (`handle_new_user`)
   - Leaderboard aggregation RPC: `public.get_leaderboard(period text)`
   - Private Storage bucket: **`pdfs`** (10 MB limit, `application/pdf` only)
   - Row Level Security policies for all tables and storage objects
3. Copy `.env.example` to `.env` (already created) and fill in your values from **Project Settings → API**:
   ```env
   VITE_SUPABASE_URL=https://your-project-ref.supabase.co
   VITE_SUPABASE_PUBLISHABLE_KEY=sb_publishable_your-public-key
   # (Legacy VITE_SUPABASE_ANON_KEY is also supported.)
   ```
   - Never commit `.env` (it is listed in `.gitignore`).
   - Never hardcode secrets or place `service_role` keys in client code.
4. Restart the dev server (`npm run dev`). The Demo Mode banner disappears automatically once valid keys are detected.
5. In **Authentication → URL Configuration**, add your app origin (e.g. `http://localhost:5173/auth?mode=reset`) to **Redirect URLs** so password reset links work seamlessly.

---

## Row Level Security (RLS) Notes

All three database tables and the `pdfs` Storage bucket have **Row Level Security enabled** so users can only modify their own data:

| Resource | SELECT | INSERT | UPDATE | DELETE |
| --- | --- | --- | --- | --- |
| `public.profiles` | Public read (`true`) for leaderboard display — contains no emails or secrets | Owner only (`auth.uid() = id`) | Owner only (`auth.uid() = id`) | Cascaded from `auth.users` |
| `public.pdfs` | Owner only (`auth.uid() = user_id`) | Owner only (`auth.uid() = user_id AND rights_confirmed = true`) | Owner only (`auth.uid() = user_id`) | Owner only (`auth.uid() = user_id`) |
| `public.quiz_results` | Owner only (`auth.uid() = user_id`) | Owner only (`auth.uid() = user_id`) | Not allowed (immutable history) | Owner only (`auth.uid() = user_id`) |
| `storage.objects` (`pdfs` bucket) | Owner folder only (`(storage.foldername(name))[1] = auth.uid()::text`) | Owner folder only | Owner folder only | Owner folder only |

### Security Tips for Production
- **Why `get_leaderboard` uses `SECURITY DEFINER`:** Individual rows in `quiz_results` stay private to each user, while the `get_leaderboard(period)` SQL function returns only aggregated weekly/all-time totals and public profile display fields (`name`, `school`, `level`, `avatar`, `streak_days`, `points`, `rank`).
- **Hardening points against client tampering:** For a competitive production app, move score calculation into a Supabase Postgres RPC or Edge Function that validates submitted answers server-side and updates `profiles.points` atomically, then remove direct client `UPDATE` privileges on `profiles.points` and `profiles.streak_days`.
- **Plugging in Gemini API:** Open [`src/lib/studyGenerator.ts`](./src/lib/studyGenerator.ts) and replace the body of `generateQuizFromText()`. Call the Gemini API from a server-side endpoint (such as a **Supabase Edge Function**) so your `GEMINI_API_KEY` is never shipped to the browser.

---

## Project Structure

```text
bezosstudy2.0/
├── supabase/
│   └── schema.sql            # Paste-ready SQL (tables, triggers, RPC, RLS, Storage bucket)
├── src/
│   ├── components/
│   │   ├── AuthGate.tsx      # Login/signup gate for protected views
│   │   ├── Avatar.tsx        # Preset emoji gradient or custom image avatar
│   │   ├── Layout.tsx        # Sidebar, mobile drawer, demo banner, top stats
│   │   └── study/
│   │       ├── FlashcardsTab.tsx
│   │       ├── QuizTab.tsx
│   │       └── SummaryTab.tsx
│   ├── context/
│   │   └── AuthContext.tsx   # Auth state & profile actions (Supabase or Demo Mode)
│   ├── lib/
│   │   ├── constants.ts      # Max size, points rules, avatars, streak helpers
│   │   ├── dataService.ts    # Unified Supabase / Demo Mode data layer
│   │   ├── demoStore.ts      # localStorage-backed Demo Mode persistence
│   │   ├── pdfExtractor.ts   # Browser PDF text extraction via pdf.js
│   │   ├── studyGenerator.ts # Summary, flashcards & generateQuizFromText()
│   │   └── supabase.ts       # Safe Supabase client init & mode detection
│   ├── pages/
│   │   ├── AuthPage.tsx
│   │   ├── DashboardPage.tsx
│   │   ├── LeaderboardPage.tsx
│   │   ├── ProfilePage.tsx
│   │   ├── StudyPage.tsx
│   │   └── UploadPage.tsx
│   ├── App.tsx
│   ├── main.tsx
│   └── types.ts
├── .env.example
├── .gitignore
└── README.md
```
