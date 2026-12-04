create table if not exists saved_tabs (
  id bigserial primary key,
  owner_sub text not null,
  song_id text not null,
  title text not null,
  artist text not null,
  source text not null default 'songsterr',
  tab_type text not null default 'chords',
  created_at timestamptz not null default now(),
  unique (owner_sub, song_id)
);

create index if not exists saved_tabs_owner_idx on saved_tabs (owner_sub, created_at desc);
