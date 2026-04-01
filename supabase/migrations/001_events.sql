create table if not exists events (
  id          uuid primary key default gen_random_uuid(),
  title       text not null,
  description text,
  category    text,  -- 'academic' | 'career' | 'club' | 'sports' | 'health' | 'financial' | 'other'
  start_date  timestamptz,
  end_date    timestamptz,
  location    text,
  url         text,
  image_url   text,
  scraped_at  timestamptz default now()
);

create index if not exists events_start_date_idx on events (start_date);
create index if not exists events_category_idx   on events (category);
