-- 001_initial_schema.sql
-- Run this in Supabase SQL editor to set up the database.

-- ============================================================================
-- profiles: extends Supabase auth.users with app-specific fields
-- ============================================================================
create table public.profiles (
  id uuid primary key references auth.users on delete cascade,
  display_name text,
  plan text not null default 'free' check (plan in ('free', 'pro', 'enterprise')),
  brand_voice text default 'friendly and approachable',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

create policy "Users can view own profile"
  on public.profiles for select
  using (auth.uid() = id);

create policy "Users can update own profile"
  on public.profiles for update
  using (auth.uid() = id);

-- Auto-create profile on signup
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id)
  values (new.id);
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- ============================================================================
-- social_accounts: connected platforms
-- ============================================================================
create table public.social_accounts (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  platform text not null check (platform in ('instagram', 'facebook', 'tiktok', 'x', 'threads', 'youtube')),
  account_handle text,
  account_id text not null,
  access_token_encrypted text not null,
  refresh_token_encrypted text,
  token_expires_at timestamptz,
  connected_at timestamptz not null default now(),
  unique (user_id, platform)
);

alter table public.social_accounts enable row level security;

create policy "Users can view own accounts"
  on public.social_accounts for select
  using (auth.uid() = user_id);

create policy "Users can delete own accounts"
  on public.social_accounts for delete
  using (auth.uid() = user_id);

-- ============================================================================
-- posts: aggregated posts from connected accounts
-- ============================================================================
create table public.posts (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  social_account_id uuid not null references public.social_accounts(id) on delete cascade,
  platform text not null,
  platform_post_id text not null,
  caption text,
  media_url text,
  permalink text,
  posted_at timestamptz,
  likes int default 0,
  comments_count int default 0,
  fetched_at timestamptz not null default now(),
  unique (user_id, platform, platform_post_id)
);

alter table public.posts enable row level security;

create policy "Users can view own posts"
  on public.posts for select
  using (auth.uid() = user_id);

create policy "Users can delete own posts"
  on public.posts for delete
  using (auth.uid() = user_id);

create index posts_user_posted_idx on public.posts (user_id, posted_at desc);

-- ============================================================================
-- rules: auto-reply rules
-- ============================================================================
create table public.rules (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  name text not null,
  trigger_type text not null check (trigger_type in ('keyword', 'faq', 'ai', 'hybrid')),
  trigger_keywords text[] default '{}',
  reply_template text,
  use_ai boolean not null default false,
  enabled boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.rules enable row level security;

create policy "Users can manage own rules"
  on public.rules for all
  using (auth.uid() = user_id);

-- ============================================================================
-- reply_log: fired replies (audit trail)
-- ============================================================================
create table public.reply_log (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  rule_id uuid references public.rules(id) on delete set null,
  post_id uuid references public.posts(id) on delete cascade,
  platform text not null,
  platform_comment_id text,
  incoming_comment text,
  reply_text text not null,
  sentiment text check (sentiment in ('positive', 'neutral', 'negative')),
  fired_at timestamptz not null default now()
);

alter table public.reply_log enable row level security;

create policy "Users can view own reply log"
  on public.reply_log for select
  using (auth.uid() = user_id);

create index reply_log_user_fired_idx on public.reply_log (user_id, fired_at desc);

-- ============================================================================
-- updated_at triggers
-- ============================================================================
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger profiles_updated_at
  before update on public.profiles
  for each row execute procedure public.set_updated_at();

create trigger rules_updated_at
  before update on public.rules
  for each row execute procedure public.set_updated_at();
