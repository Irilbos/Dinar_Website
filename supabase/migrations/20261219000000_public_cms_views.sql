-- Public views expose only published CMS content and the fields required by
-- the storefront. Keep the original views intact for deployed clients.
create or replace view public.published_cms_packages as
  select package.id,
         package.slug,
         package.package_type,
         package.name,
         package.description,
         case
           when package.price_verified or package.price_published
             then package.price
           else null
         end as price,
         package.price_verified,
         package.price_published,
         package.starting_price,
         package.image_id,
         package.image_path,
         package.show_on_homepage,
         package.display_order
  from public.wedding_packages package
  where package.is_published;

create or replace view public.published_cms_pricing as
  select item.id,
         item.category,
         item.name,
         item.description,
         case
           when item.price_verified or item.price_published then item.price
           else null
         end as price,
         item.price_verified,
         item.price_published,
         item.starting_price,
         item.unit,
         item.details,
         item.display_order
  from public.pricing_items item
  where item.price_verified or item.price_published or item.price is null;

grant select on public.published_cms_packages, public.published_cms_pricing
  to anon, authenticated;

create or replace function public.replace_package_items(
  p_package_id uuid,
  p_items jsonb
)
returns void
language plpgsql
set search_path = ''
as $$
begin
  if not public.is_admin() then
    raise exception 'Administrator access required.' using errcode = '42501';
  end if;
  if jsonb_typeof(p_items) <> 'array' then
    raise exception 'Package inclusions must be an array.' using errcode = '22023';
  end if;

  delete from public.package_items where package_id = p_package_id;
  insert into public.package_items (
    package_id, label, description, is_optional, display_order
  )
  select
    p_package_id,
    item.value ->> 'label',
    coalesce(item.value ->> 'description', ''),
    coalesce((item.value ->> 'is_optional')::boolean, false),
    coalesce((item.value ->> 'display_order')::integer, item.ordinality::integer - 1)
  from jsonb_array_elements(p_items) with ordinality as item(value, ordinality);
end;
$$;

revoke all on function public.replace_package_items(uuid, jsonb) from public, anon;
grant execute on function public.replace_package_items(uuid, jsonb) to authenticated;

grant update (display_name, username) on public.admin_profiles to authenticated;

drop policy if exists "Admins update their password state" on public.admin_profiles;
create policy "Admins update their password state" on public.admin_profiles
  for update to authenticated
  using (user_id = (select auth.uid()) and public.is_admin())
  with check (user_id = (select auth.uid()) and public.is_admin());
