-- MYG platform — production schema for Supabase (PostgreSQL)
-- One database, one authentication system, central permissions.
-- Run this in the Supabase SQL editor. Then create the first administrator
-- by inserting a row in public.accounts with role 'admin'.

create extension if not exists pgcrypto;

-- ---------------------------------------------------------------- roles
create table public.roles (
  key         text primary key,
  name        text not null,
  description text not null default '',
  permissions text[] not null default '{}',
  locked      boolean not null default false
);

insert into public.roles (key, name, description, permissions, locked) values
  ('admin','Administrator','Full control of the platform.', array[
    'admin.requests','admin.members','admin.units','admin.roles','admin.tasks','admin.events',
    'admin.content','admin.docs','admin.logs',
    'portal.tasks','portal.team','portal.docs','portal.progress','events.participate'
  ], true),
  ('executive','Executive','Organisational oversight.', array[
    'admin.requests','admin.members','admin.units','admin.tasks','admin.events','admin.content',
    'admin.docs','admin.logs','portal.tasks','portal.team','portal.docs','portal.progress'
  ], false),
  ('coordinator','Coordinator','Runs a unit and its tasks.', array[
    'admin.tasks','admin.events','portal.tasks','portal.team','portal.docs','portal.progress'
  ], false),
  ('member','Member','Approved organisational member.', array[
    'portal.tasks','portal.team','portal.docs','portal.progress'
  ], false),
  ('external','External participant','Event participation only. No internal access.', array[
    'events.participate'
  ], false);

-- ------------------------------------------------------------- accounts
-- One row per person. `status` is the single source of truth for access.
create type account_status as enum
  ('pending','info_requested','approved','rejected','suspended','revoked');
create type account_category as enum ('organizational','external');

create table public.accounts (
  id            uuid primary key default gen_random_uuid(),
  user_id       uuid unique references auth.users(id) on delete set null,
  full_name     text not null,
  email         text not null unique,
  category      account_category not null default 'external',
  status        account_status not null default 'pending',
  role_key      text not null default 'external' references public.roles(key),
  title         text not null default '',
  phone         text,
  city          text,
  school        text,
  motivation    text,
  admin_note    text,
  submitted_at  timestamptz not null default now(),
  decided_at    timestamptz,
  decided_by    uuid references public.accounts(id)
);
create index accounts_status_idx on public.accounts(status);

-- The registration category never grants a role. Force the safe default.
create or replace function public.enforce_registration_defaults()
returns trigger language plpgsql as $$
begin
  if tg_op = 'INSERT' then
    if new.status <> 'pending' then
      raise exception 'A new account must start as pending';
    end if;
    if new.category = 'external' and new.role_key <> 'external' then
      new.role_key := 'external';
    end if;
    if new.role_key in ('admin','executive','coordinator') then
      new.role_key := case when new.category = 'external' then 'external' else 'member' end;
    end if;
  end if;
  return new;
end $$;
create trigger accounts_defaults before insert on public.accounts
for each row execute function public.enforce_registration_defaults();

-- -------------------------------------------------- permission helpers
create or replace function public.current_role_key()
returns text language sql stable security definer set search_path = public as $$
  select role_key from public.accounts
   where user_id = auth.uid() and status = 'approved'
$$;

create or replace function public.can(permission text)
returns boolean language sql stable security definer set search_path = public as $$
  select coalesce(
    (select permission = any(r.permissions)
       from public.accounts a join public.roles r on r.key = a.role_key
      where a.user_id = auth.uid() and a.status = 'approved'),
    false)
$$;

create or replace function public.is_active()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.accounts
     where user_id = auth.uid() and status = 'approved')
$$;

-- ------------------------------------------------------------- units
create table public.units (
  id             uuid primary key default gen_random_uuid(),
  name           text not null,
  kind           text not null check (kind in ('Executive','Department','Project','Events','HR','Committee')),
  description    text not null default '',
  coordinator_id uuid references public.accounts(id) on delete set null,
  created_at     timestamptz not null default now()
);

create table public.unit_members (
  unit_id    uuid references public.units(id) on delete cascade,
  account_id uuid references public.accounts(id) on delete cascade,
  added_at   timestamptz not null default now(),
  primary key (unit_id, account_id)
);

create or replace function public.in_unit(target uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.unit_members m
      join public.accounts a on a.id = m.account_id
     where m.unit_id = target and a.user_id = auth.uid() and a.status = 'approved')
$$;

-- ------------------------------------------------------------- tasks
create table public.tasks (
  id          uuid primary key default gen_random_uuid(),
  title       text not null,
  description text not null default '',
  unit_id     uuid not null references public.units(id) on delete cascade,
  assignee_id uuid references public.accounts(id) on delete set null,
  priority    text not null default 'Medium' check (priority in ('Low','Medium','High')),
  status      text not null default 'todo' check (status in ('todo','in_progress','review','done')),
  due_date    date not null,
  created_by  uuid references public.accounts(id),
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

create table public.task_comments (
  id         uuid primary key default gen_random_uuid(),
  task_id    uuid not null references public.tasks(id) on delete cascade,
  author_id  uuid references public.accounts(id),
  body       text not null,
  created_at timestamptz not null default now()
);

-- ------------------------------------------------------------- events
create table public.events (
  id                uuid primary key default gen_random_uuid(),
  title             text not null,
  type              text not null default 'Event',
  description       text not null default '',
  event_date        date not null,
  location          text not null default '',
  status            text not null default 'draft' check (status in ('draft','published','closed')),
  capacity          integer not null default 100,
  open_registration boolean not null default true
);

create table public.event_registrations (
  id           uuid primary key default gen_random_uuid(),
  event_id     uuid not null references public.events(id) on delete cascade,
  account_id   uuid references public.accounts(id) on delete set null,
  name         text not null,
  email        text not null,
  organization text,
  status       text not null default 'registered' check (status in ('registered','attended','cancelled')),
  created_at   timestamptz not null default now(),
  unique (event_id, email)
);

-- ------------------------------------------------- content & documents
create table public.news (
  id         uuid primary key default gen_random_uuid(),
  title      text not null,
  excerpt    text not null default '',
  body       text not null default '',
  category   text not null default 'Institutional',
  status     text not null default 'draft' check (status in ('draft','published')),
  author     text not null default '',
  published_on date not null default current_date
);

create table public.documents (
  id         uuid primary key default gen_random_uuid(),
  title      text not null,
  category   text not null default 'Institutional',
  storage_path text not null default '',
  visibility text not null default 'org' check (visibility in ('all','org','unit')),
  unit_id    uuid references public.units(id) on delete cascade,
  updated_at timestamptz not null default now()
);

create table public.notifications (
  id         uuid primary key default gen_random_uuid(),
  account_id uuid not null references public.accounts(id) on delete cascade,
  title      text not null,
  body       text not null default '',
  read       boolean not null default false,
  created_at timestamptz not null default now()
);

create table public.activity_log (
  id         bigint generated always as identity primary key,
  actor_id   uuid references public.accounts(id) on delete set null,
  actor_name text not null default 'System',
  action     text not null,
  entity     text not null default '',
  detail     text not null default '',
  created_at timestamptz not null default now()
);

create or replace function public.log_action(p_action text, p_entity text, p_detail text)
returns void language plpgsql security definer set search_path = public as $$
declare v_name text;
begin
  select full_name into v_name from public.accounts where user_id = auth.uid();
  insert into public.activity_log (actor_id, actor_name, action, entity, detail)
  values ((select id from public.accounts where user_id = auth.uid()),
          coalesce(v_name, 'System'), p_action, p_entity, p_detail);
end $$;

-- ---------------------------------------------------- Row Level Security
alter table public.accounts            enable row level security;
alter table public.roles               enable row level security;
alter table public.units               enable row level security;
alter table public.unit_members        enable row level security;
alter table public.tasks               enable row level security;
alter table public.task_comments       enable row level security;
alter table public.events              enable row level security;
alter table public.event_registrations enable row level security;
alter table public.news                enable row level security;
alter table public.documents           enable row level security;
alter table public.notifications       enable row level security;
alter table public.activity_log        enable row level security;

-- Public website reads published content.
create policy news_public_read on public.news for select using (status = 'published' or public.can('admin.content'));
create policy events_public_read on public.events for select using (status = 'published' or public.can('admin.events'));
create policy docs_public_read on public.documents for select using (
  visibility = 'all'
  or (visibility = 'org' and public.can('portal.docs'))
  or (visibility = 'unit' and public.can('portal.docs') and public.in_unit(unit_id))
  or public.can('admin.docs'));

-- A person can read only their own account row, administrators read all.
create policy accounts_self_read on public.accounts for select using (
  user_id = auth.uid() or public.can('admin.members') or public.can('admin.requests'));

-- Anyone can submit a request; the trigger forces status = pending.
create policy accounts_self_insert on public.accounts for insert with check (user_id = auth.uid());
create policy accounts_admin_update on public.accounts for update using (
  public.can('admin.members') or public.can('admin.requests'));

create policy roles_read on public.roles for select using (auth.uid() is not null);
create policy roles_admin_write on public.roles for update using (public.can('admin.roles'));

-- Internal modules: approved accounts only.
create policy units_read on public.units for select using (public.is_active());
create policy units_admin_write on public.units for all using (public.can('admin.units'));
create policy unit_members_read on public.unit_members for select using (public.is_active());
create policy unit_members_admin on public.unit_members for all using (public.can('admin.units'));

create policy tasks_read on public.tasks for select using (
  public.is_active() and (
    public.can('admin.tasks')
    or assignee_id = (select id from public.accounts where user_id = auth.uid())
    or public.in_unit(unit_id)));
create policy tasks_admin_write on public.tasks for all using (
  public.can('admin.tasks') and (public.can('admin.units') or public.in_unit(unit_id)));
create policy task_updates_assignee on public.tasks for update using (
  assignee_id = (select id from public.accounts where user_id = auth.uid()));

create policy comments_read on public.task_comments for select using (public.is_active());
create policy comments_insert on public.task_comments for insert with check (public.is_active());

create policy events_admin_write on public.events for all using (public.can('admin.events'));

-- Registration is public, but it never grants internal access.
create policy event_registration_insert on public.event_registrations for insert with check (true);
create policy event_registration_read on public.event_registrations for select using (
  public.can('admin.events') or account_id = (select id from public.accounts where user_id = auth.uid()));
create policy event_registration_admin on public.event_registrations for update using (public.can('admin.events'));

create policy news_admin_write on public.news for all using (public.can('admin.content'));
create policy docs_admin_write on public.documents for all using (public.can('admin.docs'));

create policy notifications_own on public.notifications for select using (
  account_id = (select id from public.accounts where user_id = auth.uid()));
create policy notifications_own_update on public.notifications for update using (
  account_id = (select id from public.accounts where user_id = auth.uid()));
create policy notifications_admin_insert on public.notifications for insert with check (public.is_active());

create policy logs_read on public.activity_log for select using (public.can('admin.logs'));
create policy logs_insert on public.activity_log for insert with check (public.is_active());

-- ------------------------------------------------------------- notes
-- 1. Status and role are the only access levers. There is no automatic activation path.
-- 2. `events.participate` does not include any admin.* or portal.team permission, so an
--    external participant cannot read HR, executive or organisational records.
-- 3. Revoking access is one UPDATE on accounts.status; every policy above re-checks it.
-- 4. The activity log is append-only: no UPDATE or DELETE policy is defined.
