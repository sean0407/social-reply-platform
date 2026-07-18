# SPEC.md — 社群留言自動回覆系統 v2

> **Product Spec for social-reply-platform**
> Version 2.0.0 (draft)
> Last updated: 2026-07-18

## §1 Product Overview

**社群留言自動回覆系統 v2** is a consumer SaaS platform that lets individual creators and small businesses:

1. **Connect** their own social media accounts (IG, FB, TikTok, X, Threads, YouTube)
2. **View** all their posts/reels in one unified dashboard
3. **Configure** auto-reply rules — keyword triggers, FAQ templates, AI-generated responses
4. **Monitor** replies firing in real time across all platforms
5. **Analyze** reply performance, sentiment, and engagement

**Different from v1:** v1 was a merchant-side rule CRUD tool. v2 is a **multi-tenant consumer SaaS with real platform integrations**.

## §2 Target Users

| Persona | Use case | Priority |
|---------|----------|----------|
| Solo content creator (10K-500K followers) | Tired of replying to DMs/comments at 2am | P0 |
| Small business owner | 5-20 inbound messages/day on IG/FB | P0 |
| Marketing manager for SMB | Manages brand's social DMs | P1 |
| Influencer agency | Replies on behalf of 5+ creators | P2 |

## §3 Core Features (MVP)

### F1. Account Connection
- OAuth flow for each platform
- Store encrypted access tokens
- Refresh tokens automatically
- Show connection status per platform

### F2. Post/Reel Aggregation
- Pull all posts from connected accounts
- Display in unified feed
- Show post metadata (likes, comments, reach)
- Filter by platform / date / engagement

### F3. Auto-Reply Rules
- **Keyword trigger**: match comment text → reply with template
- **FAQ match**: extract question from comment → match to FAQ → reply
- **AI generation**: use LLM to generate contextual reply
- **Hybrid**: template + AI variables ({{name}}, {{product}})

### F4. Manual Reply
- Reply to comments directly from the dashboard
- Cross-platform inbox (one place for all DMs)
- Reply templates

### F5. Analytics
- Reply count per day/platform
- Response time avg
- Sentiment (positive/neutral/negative)
- Top keywords triggered

## §4 Acceptance Criteria (AC)

- **AC-001** User can sign up with email + password, verify email
- **AC-002** User can sign up with Google OAuth
- **AC-003** User can connect their IG business account via Meta OAuth
- **AC-004** Once connected, user's IG posts appear in dashboard within 30s
- **AC-005** User can create a keyword rule: trigger "價格" → reply with template
- **AC-006** When a comment matching "價格" arrives, auto-reply fires within 60s
- **AC-007** User can see all fired replies in a log view
- **AC-008** User can manually reply to a comment from the dashboard
- **AC-009** User can disconnect a platform and tokens are deleted
- **AC-010** User's encrypted access tokens are never logged or exposed

## §5 Architecture Decisions (ADR)

### ADR-001: Next.js 16 app router (not pages)
- Server components by default
- Streaming + RSC for fast initial load
- Vercel-native deployment

### ADR-002: Supabase for backend
- Postgres for relational data
- Auth (email + Google OAuth)
- Row-level security for multi-tenant isolation
- Realtime subscriptions for live reply firing

### ADR-003: Claude API for AI replies
- Sean already has Claude API access
- Use claude-3-5-sonnet for reply generation
- Use claude-3-haiku for fast classification (sentiment, intent)

### ADR-004: Meta Graph API for IG/FB
- Use business account OAuth (not personal)
- Webhook subscription for real-time comment events
- Rate limit: 200 calls/hour per user

### ADR-005: Defer TikTok/X/Threads to Phase 3
- Start with IG only (P0)
- TikTok requires Business API approval (2-4 weeks)
- X API v2 has $100/mo minimum
- Threads API still in beta

## §6 Tech Stack

| Layer | Choice | Rationale |
|-------|--------|-----------|
| Frontend | Next.js 16 + TS + Tailwind 4 | Match v1 stack for consistency |
| Backend | Next.js API routes + Supabase | All-in-one (auth, db, storage) |
| Database | Supabase Postgres | Multi-tenant with RLS |
| AI | Anthropic Claude API | Already have access |
| Queue | Supabase Realtime + pg_cron | No need for separate Redis |
| Deploy | Vercel + Supabase Cloud | Both free tier usable |
| Monitoring | Vercel Analytics + Sentry | Standard stack |

## §7 Data Model

```sql
-- users (Supabase auth.users, extended with profile)
profiles (
  id uuid primary key references auth.users,
  display_name text,
  plan text default 'free',  -- free / pro / enterprise
  created_at timestamptz
)

-- connected social accounts
social_accounts (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid references profiles(id) on delete cascade,
  platform text check (platform in ('instagram', 'facebook', 'tiktok', 'x', 'threads', 'youtube')),
  account_handle text,
  account_id text,  -- platform-side ID
  access_token_encrypted text,  -- encrypted at rest
  refresh_token_encrypted text,
  token_expires_at timestamptz,
  connected_at timestamptz default now()
)

-- posts aggregated from platforms
posts (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid references profiles(id) on delete cascade,
  social_account_id uuid references social_accounts(id) on delete cascade,
  platform text,
  platform_post_id text,
  caption text,
  media_url text,
  permalink text,
  posted_at timestamptz,
  likes int default 0,
  comments_count int default 0,
  fetched_at timestamptz default now()
)

-- auto-reply rules
rules (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid references profiles(id) on delete cascade,
  name text,
  trigger_type text check (trigger_type in ('keyword', 'faq', 'ai', 'hybrid')),
  trigger_keywords text[],  -- for keyword type
  reply_template text,
  use_ai boolean default false,
  enabled boolean default true,
  created_at timestamptz default now()
)

-- fired replies log
reply_log (
  id uuid primary key default uuid_generate_v4(),
  rule_id uuid references rules(id) on delete set null,
  post_id uuid references posts(id) on delete cascade,
  incoming_comment text,
  reply_text text,
  sentiment text,  -- positive / neutral / negative
  fired_at timestamptz default now()
)
```

## §8 Error Code Dictionary

| Code | Name | When | User-facing message |
|------|------|------|---------------------|
| E001 | OAUTH_FAILED | Platform OAuth flow failed | "無法連接 {platform}，請重試" |
| E002 | TOKEN_EXPIRED | Refresh token expired | "請重新連接 {platform}" |
| E003 | RATE_LIMITED | Platform API rate limit | "操作太頻繁，請稍後再試" |
| E004 | INVALID_POST | Post was deleted/private | "貼文已無法存取" |
| E005 | RULE_CONFLICT | Two rules match same comment | "規則衝突，請檢查優先順序" |
| E006 | AI_TIMEOUT | Claude API timeout | "AI 回覆逾時，已使用預設模板" |
| E007 | AI_REFUSED | Claude refused to reply | "AI 拒絕回覆（內容政策）" |
| E008 | PLATFORM_DOWN | Platform API unavailable | "{platform} 暫時無法使用" |
| E009 | DB_ERROR | Supabase query failed | "系統錯誤，請稍後再試" |
| E010 | AUTH_EXPIRED | User session expired | "登入已過期，請重新登入" |

## §9 Degradation Strategy

| Scenario | Degraded behavior | User-visible? |
|----------|-------------------|---------------|
| IG API down | Queue comments, retry every 5 min | "訊息稍後處理中" |
| Claude API timeout | Fall back to template reply | None (transparent) |
| Supabase down | Read-only mode (cached data) | "部分功能暫停" |
| Token refresh fails | Mark account as "needs re-auth" | Banner on dashboard |
| Rate limit hit | Throttle to 1 reply per 10s | "自動回覆減速中" |

## §10 Open Questions

1. **Billing:** Stripe or LemonSqueezy? Sean has Stripe experience.
2. **Multi-language:** Reply in English only for v2? Or i18n from day 1?
3. **Free tier limits:** How many replies/month? How many connected accounts?
4. **Webhook reliability:** What if our server is down when a comment comes in?
5. **DM support:** v2 is comment-only? DMs in v3?
6. **Anti-spam:** How to prevent the system from being used for spam?

## §11 Roadmap

| Phase | Scope | Target |
|-------|-------|--------|
| **Phase 1** | Auth, IG connect, view posts, manual reply | 2 weeks |
| **Phase 2** | Auto-reply rules (keyword + FAQ + AI) | 2 weeks |
| **Phase 3** | FB + TikTok + Threads | 3 weeks |
| **Phase 4** | Stripe billing, public marketing | 2 weeks |
| **Phase 5** | X + YouTube + analytics dashboard | 3 weeks |

## §12 Success Metrics

- 100 signups in first month
- 50% activation rate (connect at least 1 account)
- 30% weekly retention
- 80% auto-reply success rate (no manual intervention needed)
- NPS > 40
