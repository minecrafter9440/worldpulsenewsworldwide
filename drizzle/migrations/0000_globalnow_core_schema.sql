-- ============ roles ============
create type public.app_role as enum ('admin', 'editor', 'user');

create table public.user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  role public.app_role not null,
  created_at timestamptz not null default now(),
  unique (user_id, role)
);
grant select on public.user_roles to authenticated;
grant all on public.user_roles to service_role;
alter table public.user_roles enable row level security;

create or replace function public.has_role(_user_id uuid, _role public.app_role)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.user_roles where user_id = _user_id and role = _role)
$$;

create policy "own roles readable" on public.user_roles
  for select to authenticated using (auth.uid() = user_id);
create policy "admins read all roles" on public.user_roles
  for select to authenticated using (public.has_role(auth.uid(), 'admin'));
create policy "admins manage roles" on public.user_roles
  for all to authenticated using (public.has_role(auth.uid(), 'admin')) with check (public.has_role(auth.uid(), 'admin'));

-- ============ profiles ============
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text,
  avatar_url text,
  country text,
  language text not null default 'en',
  newsletter boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
grant select, insert, update on public.profiles to authenticated;
grant all on public.profiles to service_role;
alter table public.profiles enable row level security;
create policy "own profile select" on public.profiles for select to authenticated using (auth.uid() = id);
create policy "own profile insert" on public.profiles for insert to authenticated with check (auth.uid() = id);
create policy "own profile update" on public.profiles for update to authenticated using (auth.uid() = id) with check (auth.uid() = id);
create policy "admins read profiles" on public.profiles for select to authenticated using (public.has_role(auth.uid(), 'admin'));

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, display_name, avatar_url)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'name', split_part(new.email, '@', 1)),
    new.raw_user_meta_data->>'avatar_url'
  )
  on conflict (id) do nothing;
  -- first ever user becomes admin so the newsroom is manageable without hardcoded credentials
  if not exists (select 1 from public.user_roles where role = 'admin') then
    insert into public.user_roles (user_id, role) values (new.id, 'admin') on conflict do nothing;
  end if;
  insert into public.user_roles (user_id, role) values (new.id, 'user') on conflict do nothing;
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ============ categories ============
create table public.categories (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  description text,
  cover_image_url text,
  accent text,
  position int not null default 0,
  enabled boolean not null default true,
  created_at timestamptz not null default now()
);
grant select on public.categories to anon, authenticated;
grant all on public.categories to service_role;
grant insert, update, delete on public.categories to authenticated;
alter table public.categories enable row level security;
create policy "categories public read" on public.categories for select to anon, authenticated using (enabled or public.has_role(auth.uid(), 'admin'));
create policy "categories admin write" on public.categories for all to authenticated using (public.has_role(auth.uid(), 'admin')) with check (public.has_role(auth.uid(), 'admin'));

-- ============ news sources ============
create table public.news_sources (
  id uuid primary key default gen_random_uuid(),
  key text not null unique,
  name text not null,
  feed_url text not null,
  category_slug text not null default 'world',
  country text not null default 'global',
  language text not null default 'en',
  priority int not null default 100,
  enabled boolean not null default true,
  created_at timestamptz not null default now()
);
grant select on public.news_sources to anon, authenticated;
grant all on public.news_sources to service_role;
grant insert, update, delete on public.news_sources to authenticated;
alter table public.news_sources enable row level security;
create policy "sources public read" on public.news_sources for select to anon, authenticated using (true);
create policy "sources admin write" on public.news_sources for all to authenticated using (public.has_role(auth.uid(), 'admin')) with check (public.has_role(auth.uid(), 'admin'));

-- ============ articles ============
create table public.articles (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  subtitle text,
  content text,
  excerpt text,
  category_slug text not null default 'world',
  author text,
  cover_image_url text,
  source_name text,
  source_url text,
  tags text[] not null default '{}',
  status text not null default 'draft',
  featured boolean not null default false,
  breaking boolean not null default false,
  published_at timestamptz,
  external_id text unique,
  ingested boolean not null default false,
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index articles_status_published_idx on public.articles (status, published_at desc);
create index articles_category_idx on public.articles (category_slug, published_at desc);
create index articles_featured_idx on public.articles (featured) where featured;
grant select on public.articles to anon, authenticated;
grant all on public.articles to service_role;
grant insert, update, delete on public.articles to authenticated;
alter table public.articles enable row level security;
create policy "articles public read published" on public.articles
  for select to anon, authenticated using (status = 'published');
create policy "articles admin read all" on public.articles
  for select to authenticated using (public.has_role(auth.uid(), 'admin') or public.has_role(auth.uid(), 'editor'));
create policy "articles admin write" on public.articles
  for all to authenticated
  using (public.has_role(auth.uid(), 'admin') or public.has_role(auth.uid(), 'editor'))
  with check (public.has_role(auth.uid(), 'admin') or public.has_role(auth.uid(), 'editor'));

-- ============ breaking news ============
create table public.breaking_news (
  id uuid primary key default gen_random_uuid(),
  headline text not null,
  url text,
  priority int not null default 1,
  active boolean not null default true,
  expires_at timestamptz,
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now()
);
grant select on public.breaking_news to anon, authenticated;
grant all on public.breaking_news to service_role;
grant insert, update, delete on public.breaking_news to authenticated;
alter table public.breaking_news enable row level security;
create policy "breaking public read" on public.breaking_news
  for select to anon, authenticated using (active and (expires_at is null or expires_at > now()));
create policy "breaking admin read" on public.breaking_news
  for select to authenticated using (public.has_role(auth.uid(), 'admin'));
create policy "breaking admin write" on public.breaking_news
  for all to authenticated using (public.has_role(auth.uid(), 'admin')) with check (public.has_role(auth.uid(), 'admin'));

-- ============ saved articles ============
create table public.saved_articles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  article_key text not null,
  title text not null,
  url text not null,
  image_url text,
  source_name text,
  category_slug text,
  published_at timestamptz,
  created_at timestamptz not null default now(),
  unique (user_id, article_key)
);
create index saved_articles_user_idx on public.saved_articles (user_id, created_at desc);
grant select, insert, delete on public.saved_articles to authenticated;
grant all on public.saved_articles to service_role;
alter table public.saved_articles enable row level security;
create policy "own saved select" on public.saved_articles for select to authenticated using (auth.uid() = user_id);
create policy "own saved insert" on public.saved_articles for insert to authenticated with check (auth.uid() = user_id);
create policy "own saved delete" on public.saved_articles for delete to authenticated using (auth.uid() = user_id);

-- ============ fetch logs ============
create table public.news_fetch_logs (
  id uuid primary key default gen_random_uuid(),
  provider text not null,
  status text not null,
  http_status int,
  error_message text,
  fetched int not null default 0,
  inserted int not null default 0,
  rejected int not null default 0,
  duplicates int not null default 0,
  duration_ms int,
  created_at timestamptz not null default now()
);
create index news_fetch_logs_created_idx on public.news_fetch_logs (created_at desc);
grant all on public.news_fetch_logs to service_role;
grant select on public.news_fetch_logs to authenticated;
alter table public.news_fetch_logs enable row level security;
create policy "logs admin read" on public.news_fetch_logs
  for select to authenticated using (public.has_role(auth.uid(), 'admin'));

-- ============ seed categories + sources ============
insert into public.categories (slug, name, description, position) values
  ('world', 'World', 'Global reporting on the events shaping every continent.', 1),
  ('politics', 'Politics', 'Power, policy and elections across the world''s capitals.', 2),
  ('business', 'Business', 'Markets, companies and the global economy.', 3),
  ('technology', 'Technology', 'AI, cybersecurity, gadgets, software and the frontier of innovation.', 4),
  ('science', 'Science', 'Discovery, research and the natural world.', 5),
  ('health', 'Health', 'Medicine, public health and wellbeing.', 6),
  ('environment', 'Climate', 'Climate science, energy and the environment.', 7),
  ('sports', 'Sports', 'Results, analysis and the stories behind the game.', 8),
  ('entertainment', 'Entertainment', 'Film, music, streaming and culture.', 9),
  ('lifestyle', 'Travel', 'Travel, food and modern living.', 10)
on conflict (slug) do nothing;