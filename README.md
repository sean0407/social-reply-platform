# Social Reply Platform

**Consumer SaaS for social media auto-reply.**

Connect your own social media accounts, see all your posts in one place, and configure auto-reply rules that fire across platforms.

> **v2** of the original `社群留言自動回覆系統` (v1, completed 2026-07-13).
> See [SPEC.md](./SPEC.md) for the full product spec.

## Features (Phase 1 - in development)

- ✅ Email + Google sign-in
- ✅ Connect Instagram Business account via Meta OAuth
- ✅ View all your IG posts in a unified dashboard
- ✅ Encrypted token storage (AES-256-GCM)
- 🚧 Auto-reply rules (keyword + AI)
- 📋 Phase 3: Facebook, TikTok, X, Threads

## Tech Stack

- **Frontend:** Next.js 16 (app router) + TypeScript + Tailwind 4
- **Backend:** Next.js API routes + Supabase (Postgres + Auth)
- **AI:** Anthropic Claude API
- **Deployment:** Vercel + Supabase Cloud

## Quick Start (local dev)

### 1. Set up Supabase

1. Create a project at [supabase.com](https://supabase.com)
2. Run `data/migrations/001_initial_schema.sql` in the SQL editor
3. Copy `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` from Project Settings → API
4. Copy `SUPABASE_SERVICE_ROLE_KEY` (⚠️ keep this secret!)

### 2. Set up Meta (Instagram)

1. Create a Meta App at [developers.facebook.com](https://developers.facebook.com)
2. Add the "Instagram" product
3. Add OAuth redirect URI: `http://localhost:3000/api/auth/callback/instagram`
4. Copy `META_APP_ID` and `META_APP_SECRET`
5. Generate `ENCRYPTION_KEY`:
   ```bash
   openssl rand -hex 32
   ```

### 3. Install + run

```bash
npm install
cp .env.example .env.local
# fill in all the values
npm run dev
```

Open http://localhost:3000

## Architecture

```
src/
├── app/
│   ├── (auth)/         ← login, signup
│   ├── (dashboard)/    ← protected dashboard routes
│   │   ├── accounts/   ← connect/disconnect platforms
│   │   ├── posts/      ← view aggregated posts
│   │   └── rules/      ← manage auto-reply rules
│   └── api/            ← backend API routes
│       ├── auth/       ← OAuth callbacks
│       └── posts/      ← IG sync endpoint
├── lib/
│   ├── db/             ← Supabase clients
│   ├── platforms/      ← Instagram, FB, TikTok, X, Threads integrations
│   └── ai/             ← Claude API helpers
└── components/         ← React components
```

## License

MIT
