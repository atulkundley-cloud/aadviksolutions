-- Our Associates / Partners table for Aadvik Solutions
create table if not exists public.associates (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  category text not null default '',
  description text not null default '',
  logo_url text not null default '',
  website_url text default '',
  sort_order integer not null default 0,
  published boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.associates enable row level security;

-- Public can view published associates
drop policy if exists "Public can read published associates" on public.associates;
create policy "Public can read published associates"
  on public.associates
  for select
  using (published = true);

-- Admins can manage all associates
drop policy if exists "Admins can manage associates" on public.associates;
create policy "Admins can manage associates"
  on public.associates
  for all
  using (
    exists (
      select 1 from public.admin_profiles ap
      where ap.id = auth.uid()
    )
  )
  with check (
    exists (
      select 1 from public.admin_profiles ap
      where ap.id = auth.uid()
    )
  );
