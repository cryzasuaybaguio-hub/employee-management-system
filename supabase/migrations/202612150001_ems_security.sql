-- Apply after backing up existing data. This migration preserves the current table names/columns.
create extension if not exists pgcrypto;

create table if not exists public."ems-users" (
  id uuid primary key,
  full_name text not null,
  email text not null unique,
  is_admin boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public."ems-employees" (
  id uuid primary key default gen_random_uuid(),
  f_name text not null,
  m_name text not null default '',
  l_name text not null,
  ext_name text not null default '',
  email text not null,
  phone text not null,
  created_at timestamptz not null default now()
);

-- On an existing starter database, make the profile ID correspond to an Auth user.
-- Existing profile rows must be reconciled with auth.users before applying this FK.
do $$ begin
  if not exists (select 1 from pg_constraint where conrelid = 'public."ems-users"'::regclass and confrelid = 'auth.users'::regclass and contype = 'f') then
    alter table public."ems-users" add constraint ems_users_auth_user_fk
      foreign key (id) references auth.users(id) on delete cascade;
  end if;
end $$;

alter table public."ems-users" enable row level security;
alter table public."ems-employees" enable row level security;

-- Remove the insecure public policies from the starter README.
do $$ declare p record; begin
  for p in select policyname, tablename from pg_policies
    where schemaname='public' and tablename in ('ems-users','ems-employees')
  loop execute format('drop policy if exists %I on public.%I',p.policyname,p.tablename); end loop;
end $$;

-- A signed-in user may read only their own role/profile. All privileged writes and employee
-- access are performed by the Edge Function after it validates the caller's JWT and role.
create policy "Users can read own profile" on public."ems-users"
  for select to authenticated using (id = auth.uid());

revoke all on public."ems-users" from anon, authenticated;
grant select on public."ems-users" to authenticated;
revoke all on public."ems-employees" from anon, authenticated;

-- Ensure existing starter rows have a matching Auth user before enforcing the FK.
-- For a fresh install, create/invite users through the Admin Users page after promoting
-- the first administrator with the bootstrap SQL in README.md.
grant select, insert, update, delete on public."ems-employees", public."ems-users" to service_role;
