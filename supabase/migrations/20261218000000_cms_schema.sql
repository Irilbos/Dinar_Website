create extension if not exists pgcrypto;

create table if not exists public.admin_profiles (
  user_id uuid primary key references auth.users (id) on delete cascade,
  email text not null unique,
  username text not null unique,
  display_name text not null default '',
  must_change_password boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.pages (
  id uuid primary key default gen_random_uuid(),
  path text not null unique check (path like '/%'),
  title text not null,
  subtitle text not null default '',
  content jsonb not null default '{}'::jsonb,
  published_title text,
  published_subtitle text,
  published_content jsonb,
  status text not null default 'draft'
    check (status in ('draft', 'published', 'unpublished')),
  created_by uuid references auth.users (id) on delete set null,
  updated_by uuid references auth.users (id) on delete set null,
  published_by uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  published_at timestamptz
);

create table if not exists public.page_sections (
  id uuid primary key default gen_random_uuid(),
  page_id uuid not null references public.pages (id) on delete cascade,
  section_key text not null,
  section_type text not null,
  title text not null default '',
  subtitle text not null default '',
  description text not null default '',
  content jsonb not null default '{}'::jsonb,
  image_id uuid,
  is_visible boolean not null default true,
  display_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (page_id, section_key)
);

create table if not exists public.media (
  id uuid primary key default gen_random_uuid(),
  bucket_id text not null default 'dinar-media',
  storage_path text not null unique,
  original_bucket_id text not null default 'dinar-media',
  original_storage_path text,
  filename text not null,
  mime_type text not null,
  file_size bigint not null check (file_size >= 0),
  width integer check (width is null or width > 0),
  height integer check (height is null or height > 0),
  alt_text text not null default '',
  description text not null default '',
  checksum text,
  is_public boolean not null default true,
  uploaded_by uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.page_sections
  drop constraint if exists page_sections_image_id_fkey;
alter table public.page_sections
  add constraint page_sections_image_id_fkey
  foreign key (image_id) references public.media (id) on delete restrict;

create table if not exists public.catalog_categories (
  slug text primary key,
  label text not null,
  display_order integer not null default 0
);

create table if not exists public.catalog_items (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  name text not null,
  category_slug text not null references public.catalog_categories (slug),
  transaction_type text not null,
  price numeric(12, 2) check (price is null or price >= 0),
  price_verified boolean not null default false,
  price_published boolean not null default false,
  tayang boolean not null default true,
  starting_price boolean not null default false,
  rating numeric(2, 1),
  description text not null default '',
  details jsonb not null default '{}'::jsonb,
  image_id uuid references public.media (id) on delete restrict,
  image_path text not null default '',
  display_order integer not null default 0,
  created_by uuid references auth.users (id) on delete set null,
  updated_by uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.services (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  description text not null default '',
  price numeric(12, 2) check (price is null or price >= 0),
  price_verified boolean not null default false,
  image_id uuid references public.media (id) on delete restrict,
  image_path text not null default '',
  gallery jsonb not null default '[]'::jsonb,
  cta_label text not null default '',
  cta_href text not null default '',
  seo_title text not null default '',
  seo_description text not null default '',
  is_published boolean not null default false,
  display_order integer not null default 0,
  created_by uuid references auth.users (id) on delete set null,
  updated_by uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.wedding_packages (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  package_type text not null default 'wedding'
    check (package_type in ('wedding', 'bundling', 'clothing', 'makeup')),
  name text not null,
  description text not null default '',
  price numeric(12, 2) check (price is null or price >= 0),
  price_verified boolean not null default false,
  price_published boolean not null default false,
  starting_price boolean not null default false,
  image_id uuid references public.media (id) on delete restrict,
  image_path text not null default '',
  is_published boolean not null default false,
  show_on_homepage boolean not null default false,
  display_order integer not null default 0,
  created_by uuid references auth.users (id) on delete set null,
  updated_by uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  published_at timestamptz
);

create table if not exists public.package_items (
  id uuid primary key default gen_random_uuid(),
  package_id uuid not null references public.wedding_packages (id) on delete cascade,
  label text not null,
  description text not null default '',
  is_optional boolean not null default false,
  display_order integer not null default 0,
  unique (package_id, label, is_optional)
);

create table if not exists public.pricing_items (
  id uuid primary key default gen_random_uuid(),
  category text not null,
  name text not null,
  description text not null default '',
  price numeric(12, 2) check (price is null or price >= 0),
  price_verified boolean not null default false,
  price_published boolean not null default false,
  starting_price boolean not null default false,
  unit text not null default '',
  details jsonb not null default '{}'::jsonb,
  display_order integer not null default 0,
  created_by uuid references auth.users (id) on delete set null,
  updated_by uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (category, name)
);

create table if not exists public.site_settings (
  setting_key text primary key,
  value jsonb not null default 'null'::jsonb,
  updated_by uuid references auth.users (id) on delete set null,
  updated_at timestamptz not null default now()
);

create table if not exists public.seo_metadata (
  id uuid primary key default gen_random_uuid(),
  path text not null unique,
  title text not null default '',
  description text not null default '',
  canonical_url text not null default '',
  open_graph_title text not null default '',
  open_graph_description text not null default '',
  open_graph_image_id uuid references public.media (id) on delete restrict,
  open_graph_image_path text not null default '',
  allow_indexing boolean not null default true,
  updated_by uuid references auth.users (id) on delete set null,
  updated_at timestamptz not null default now()
);

create table if not exists public.content_revisions (
  id uuid primary key default gen_random_uuid(),
  entity_type text not null,
  entity_id uuid not null,
  revision_number integer not null,
  snapshot jsonb not null,
  created_by uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now(),
  unique (entity_type, entity_id, revision_number)
);

create table if not exists public.activity_logs (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid references auth.users (id) on delete set null,
  action text not null,
  entity_type text not null default '',
  entity_id uuid,
  details jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists pages_status_path_idx on public.pages (status, path);
create index if not exists page_sections_page_order_idx
  on public.page_sections (page_id, display_order);
create index if not exists media_created_at_idx on public.media (created_at desc);
create index if not exists catalog_items_category_order_idx
  on public.catalog_items (category_slug, display_order);
create index if not exists services_published_order_idx
  on public.services (is_published, display_order);
create index if not exists wedding_packages_published_order_idx
  on public.wedding_packages (is_published, display_order);
create index if not exists pricing_items_category_order_idx
  on public.pricing_items (category, display_order);
create index if not exists revisions_entity_created_idx
  on public.content_revisions (entity_type, entity_id, created_at desc);
create index if not exists activity_logs_created_at_idx
  on public.activity_logs (created_at desc);

insert into public.catalog_categories (slug, label, display_order)
values
  ('pengantin', 'Busana Pengantin', 1),
  ('wisuda', 'Kebaya Wisuda', 2),
  ('bridesmaids', 'Bridesmaids', 3),
  ('among', 'Among & Keluarga', 4),
  ('rtw', 'Ready-to-Wear', 5),
  ('pria', 'Busana Pria', 6),
  ('makeup', 'Makeup Pengantin', 7)
on conflict (slug) do update
set label = excluded.label,
    display_order = excluded.display_order;

create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists set_admin_profiles_updated_at on public.admin_profiles;
create trigger set_admin_profiles_updated_at before update on public.admin_profiles
  for each row execute function public.set_updated_at();
drop trigger if exists set_pages_updated_at on public.pages;
create trigger set_pages_updated_at before update on public.pages
  for each row execute function public.set_updated_at();
drop trigger if exists set_page_sections_updated_at on public.page_sections;
create trigger set_page_sections_updated_at before update on public.page_sections
  for each row execute function public.set_updated_at();
drop trigger if exists set_media_updated_at on public.media;
create trigger set_media_updated_at before update on public.media
  for each row execute function public.set_updated_at();
drop trigger if exists set_catalog_items_updated_at on public.catalog_items;
create trigger set_catalog_items_updated_at before update on public.catalog_items
  for each row execute function public.set_updated_at();
drop trigger if exists set_services_updated_at on public.services;
create trigger set_services_updated_at before update on public.services
  for each row execute function public.set_updated_at();
drop trigger if exists set_wedding_packages_updated_at on public.wedding_packages;
create trigger set_wedding_packages_updated_at before update on public.wedding_packages
  for each row execute function public.set_updated_at();
drop trigger if exists set_pricing_items_updated_at on public.pricing_items;
create trigger set_pricing_items_updated_at before update on public.pricing_items
  for each row execute function public.set_updated_at();
drop trigger if exists set_site_settings_updated_at on public.site_settings;
create trigger set_site_settings_updated_at before update on public.site_settings
  for each row execute function public.set_updated_at();
drop trigger if exists set_seo_metadata_updated_at on public.seo_metadata;
create trigger set_seo_metadata_updated_at before update on public.seo_metadata
  for each row execute function public.set_updated_at();

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.admin_profiles
    where user_id = (select auth.uid())
  );
$$;

revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to authenticated;

alter table public.admin_profiles enable row level security;
alter table public.pages enable row level security;
alter table public.page_sections enable row level security;
alter table public.media enable row level security;
alter table public.catalog_categories enable row level security;
alter table public.catalog_items enable row level security;
alter table public.services enable row level security;
alter table public.wedding_packages enable row level security;
alter table public.package_items enable row level security;
alter table public.pricing_items enable row level security;
alter table public.site_settings enable row level security;
alter table public.seo_metadata enable row level security;
alter table public.content_revisions enable row level security;
alter table public.activity_logs enable row level security;

grant select, insert, update, delete on
  public.admin_profiles,
  public.pages,
  public.page_sections,
  public.media,
  public.catalog_categories,
  public.catalog_items,
  public.services,
  public.wedding_packages,
  public.package_items,
  public.pricing_items,
  public.site_settings,
  public.seo_metadata,
  public.content_revisions,
  public.activity_logs
to authenticated;

revoke update on public.admin_profiles from authenticated;
grant update (must_change_password) on public.admin_profiles to authenticated;

drop policy if exists "Admin profile is private" on public.admin_profiles;
create policy "Admin profile is private" on public.admin_profiles
  for select to authenticated
  using (user_id = (select auth.uid()) and public.is_admin());
drop policy if exists "Admins update their password state" on public.admin_profiles;
create policy "Admins update their password state" on public.admin_profiles
  for update to authenticated
  using (user_id = (select auth.uid()) and public.is_admin())
  with check (user_id = (select auth.uid()) and public.is_admin());

drop policy if exists "Admins manage pages" on public.pages;
create policy "Admins manage pages" on public.pages
  for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

drop policy if exists "Admins manage page sections" on public.page_sections;
create policy "Admins manage page sections" on public.page_sections
  for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

drop policy if exists "Admins manage media metadata" on public.media;
create policy "Admins manage media metadata" on public.media
  for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

drop policy if exists "Admins manage catalog categories" on public.catalog_categories;
create policy "Admins manage catalog categories" on public.catalog_categories
  for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

drop policy if exists "Admins manage catalog items" on public.catalog_items;
create policy "Admins manage catalog items" on public.catalog_items
  for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

drop policy if exists "Admins manage services" on public.services;
create policy "Admins manage services" on public.services
  for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

drop policy if exists "Admins manage wedding packages" on public.wedding_packages;
create policy "Admins manage wedding packages" on public.wedding_packages
  for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

drop policy if exists "Admins manage package items" on public.package_items;
create policy "Admins manage package items" on public.package_items
  for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

drop policy if exists "Admins manage pricing" on public.pricing_items;
create policy "Admins manage pricing" on public.pricing_items
  for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

drop policy if exists "Admins manage site settings" on public.site_settings;
create policy "Admins manage site settings" on public.site_settings
  for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

drop policy if exists "Admins manage SEO" on public.seo_metadata;
create policy "Admins manage SEO" on public.seo_metadata
  for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

drop policy if exists "Admins manage revisions" on public.content_revisions;
create policy "Admins manage revisions" on public.content_revisions
  for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

drop policy if exists "Admins read activity log" on public.activity_logs;
create policy "Admins read activity log" on public.activity_logs
  for select to authenticated using (public.is_admin());
drop policy if exists "Admins append activity log" on public.activity_logs;
create policy "Admins append activity log" on public.activity_logs
  for insert to authenticated with check (public.is_admin());

create or replace view public.published_pages as
  select p.id, p.path,
         coalesce(p.published_title, p.title) as title,
         coalesce(p.published_subtitle, p.subtitle) as subtitle,
         p.published_content as content,
         p.published_at
  from public.pages p
  where p.published_at is not null and p.status <> 'unpublished';

create or replace view public.published_catalog_items as
  select i.id, i.code, i.name, i.category_slug, c.label as category_label,
         i.transaction_type,
         case when i.price_verified or i.price_published then i.price else null end as price,
         i.price_verified, i.price_published, i.starting_price, i.rating,
         i.description, i.details, i.image_id, i.image_path, i.display_order
  from public.catalog_items i
  join public.catalog_categories c on c.slug = i.category_slug
  where i.tayang;

create or replace view public.published_services as
  select id, slug, name, description,
         case when price_verified then price else null end as price,
         price_verified, image_id,
         image_path, gallery, cta_label, cta_href, seo_title,
         seo_description, display_order
  from public.services
  where is_published;

create or replace view public.published_wedding_packages as
  select id, slug, name, description,
         case when price_verified or price_published then price else null end as price,
         price_verified, price_published, starting_price, image_id,
         image_path, show_on_homepage, display_order
  from public.wedding_packages
  where is_published;

create or replace view public.published_package_items as
  select item.id, item.package_id, item.label, item.description,
         item.is_optional, item.display_order
  from public.package_items item
  join public.wedding_packages package on package.id = item.package_id
  where package.is_published;

create or replace view public.published_pricing_items as
  select id, category, name, description,
         case when price_verified or price_published then price else null end as price,
         price_verified, price_published, starting_price, unit, display_order
  from public.pricing_items
  where price_verified or price_published or price is null;

create or replace view public.published_site_settings as
  select setting_key, value from public.site_settings;

create or replace view public.published_media as
  select id, storage_path, filename, mime_type, width, height, alt_text, description
  from public.media
  where is_public;

create or replace view public.published_seo_metadata as
  select seo.path, seo.title, seo.description, seo.canonical_url,
         seo.open_graph_title, seo.open_graph_description,
         seo.open_graph_image_path, seo.allow_indexing
  from public.seo_metadata seo
  left join public.pages page on page.path = seo.path
  where seo.allow_indexing and (page.id is null or page.status = 'published');

create or replace view public.media_usage as
  select section.image_id, 'page_section'::text as entity_type,
         section.id as entity_id, section.section_key as label
  from public.page_sections section
  where section.image_id is not null and public.is_admin()
  union all
  select item.image_id, 'catalog_item'::text, item.id, item.name
  from public.catalog_items item
  where item.image_id is not null and public.is_admin()
  union all
  select service.image_id, 'service'::text, service.id, service.name
  from public.services service
  where service.image_id is not null and public.is_admin()
  union all
  select package.image_id, 'package'::text, package.id, package.name
  from public.wedding_packages package
  where package.image_id is not null and public.is_admin()
  union all
  select seo.open_graph_image_id, 'seo'::text, seo.id, seo.path
  from public.seo_metadata seo
  where seo.open_graph_image_id is not null and public.is_admin();

grant select on
  public.published_pages,
  public.published_catalog_items,
  public.published_services,
  public.published_wedding_packages,
  public.published_package_items,
  public.published_pricing_items,
  public.published_site_settings,
  public.published_media,
  public.published_seo_metadata
to anon, authenticated;
grant select on public.media_usage to authenticated;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'dinar-media',
  'dinar-media',
  true,
  10485760,
  array['image/jpeg', 'image/png', 'image/webp', 'image/svg+xml']
)
on conflict (id) do update
set public = excluded.public,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'dinar-originals',
  'dinar-originals',
  false,
  10485760,
  array['image/jpeg', 'image/png', 'image/webp', 'image/svg+xml']
)
on conflict (id) do update
set public = excluded.public,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Admins upload Dinar media" on storage.objects;
create policy "Admins upload Dinar media" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'dinar-media' and public.is_admin());

drop policy if exists "Admins update Dinar media" on storage.objects;
create policy "Admins update Dinar media" on storage.objects
  for update to authenticated
  using (bucket_id = 'dinar-media' and public.is_admin())
  with check (bucket_id = 'dinar-media' and public.is_admin());

drop policy if exists "Admins delete Dinar media" on storage.objects;
create policy "Admins delete Dinar media" on storage.objects
  for delete to authenticated
  using (bucket_id = 'dinar-media' and public.is_admin());

drop policy if exists "Admins manage Dinar originals" on storage.objects;
create policy "Admins manage Dinar originals" on storage.objects
  for all to authenticated
  using (bucket_id = 'dinar-originals' and public.is_admin())
  with check (bucket_id = 'dinar-originals' and public.is_admin());
