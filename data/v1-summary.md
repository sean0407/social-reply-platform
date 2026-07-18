# v1 Summary — 社群留言自動回覆系統

## What v1 was

A **simple rule-based FAQ system** for商家 (merchants). Built in a few hours as MVP.

### Tech
- Next.js 16 + TypeScript + Tailwind 4
- 50 pre-loaded FAQs
- CRUD for rules
- One-click copy
- JSON import/export
- "Add unmatched to FAQ" suggestion
- RWD

### What it did NOT do
- ❌ No multi-platform support
- ❌ No user auth
- ❌ No real IG/FB/TikTok API integration
- ❌ No AI-generated replies
- ❌ No real-time auto-firing
- ❌ Was a tool, not a service

### Outcome
- ✅ Build passed
- ✅ Deployed to Vercel
- ✅ SOP.md written (reusable as SaaS base)
- ⚠️ Vercel description still says "設定中" — should be "Production Ready"

### Decision
v1 was a **prototype to validate the concept** of "auto-reply for social media". v2 (this project) is the **real product**: a multi-tenant SaaS where consumers connect their own accounts.

## Lessons learned from v1

1. **Rules without real platforms = toy.** v2 needs actual API integration.
2. **No auth = no business model.** v2 must have proper auth from day 1.
3. **localStorage is fine for prototypes, not products.** v2 must use Postgres.
4. **AI is a feature, not the whole product.** v2 uses AI as one of several reply strategies.
5. **UX must support 6+ platforms.** v1 was platform-agnostic in a useless way.
