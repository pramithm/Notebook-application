-- Run this once in Supabase: SQL Editor -> New query -> paste -> Run.

create table if not exists ideas (
  id          bigint generated always as identity primary key,
  text        text not null,
  tag         text,
  done        boolean not null default false,
  created_at  timestamptz not null default now()
);

create table if not exists pages (
  id           bigint generated always as identity primary key,
  page_number  integer not null unique,
  title        text not null default '',
  style        text not null default 'ruled' check (style in ('ruled', 'plain')),
  content      text not null default '',
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);

create index if not exists ideas_created_at_idx on ideas (created_at desc);

-- Lock the tables down. The app talks to them only from the server with the
-- service role key, so no public access is needed.
alter table ideas enable row level security;
alter table pages enable row level security;
