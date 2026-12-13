-- =========================================================================
-- StudPro Migration 05: Dynamic Event Categories with Cascade Updates
-- =========================================================================

create table if not exists public.event_categories (
    id text primary key,
    label text not null,
    display_order integer not null default 0,
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now()
);

drop trigger if exists set_updated_at_event_categories on public.event_categories;
create trigger set_updated_at_event_categories
    before update on public.event_categories
    for each row execute function public.handle_updated_at();

-- Enable RLS
alter table public.event_categories enable row level security;

drop policy if exists "public_read_event_categories" on public.event_categories;
create policy "public_read_event_categories"
    on public.event_categories for select
    using (true);

drop policy if exists "admin_write_event_categories" on public.event_categories;
create policy "admin_write_event_categories"
    on public.event_categories for all
    using (public.is_admin())
    with check (public.is_admin());

-- Seed default categories
insert into public.event_categories (id, label, display_order)
values
    ('career-fairs', 'Career Fairs & CV Clinics', 1),
    ('industry-visits', 'Industry Visits', 2),
    ('workshops', 'Workshops', 3),
    ('webinar', 'Webinars', 4)
on conflict (id) do nothing;

-- Ensure any existing category values in public.events exist in event_categories before adding FK
insert into public.event_categories (id, label, display_order)
select distinct
    e.category,
    initcap(replace(replace(e.category, '-', ' '), '_', ' ')),
    99
from public.events e
where e.category is not null
  and not exists (
      select 1 from public.event_categories ec where ec.id = e.category
  );

-- Replace static CHECK constraint with cascading foreign key
alter table public.events drop constraint if exists events_category_check;
alter table public.events drop constraint if exists events_category_fkey;
alter table public.events
    add constraint events_category_fkey
    foreign key (category)
    references public.event_categories(id)
    on update cascade
    on delete restrict;
