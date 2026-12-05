create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  username text not null unique check (username ~ '^[A-Za-z0-9._-]{3,30}$'),
  email text not null unique,
  full_name text not null default '',
  age integer,
  course text not null default '',
  semester text not null default '',
  long_term_goal text not null default '',
  interests text[] not null default '{}',
  interest_tags text[] not null default '{}',
  discoverable boolean not null default false,
  contact_link text,
  linkedin_url text,
  instagram_url text,
  role text not null default 'student' check (role in ('student', 'admin')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.profiles
  add column if not exists updated_at timestamptz not null default now();

create table if not exists public.opportunities (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  org text not null,
  type text not null check (type in ('internship', 'hackathon', 'scholarship', 'event')),
  niche text[] not null default '{}',
  campus text not null default 'on' check (campus in ('on', 'off')),
  description text not null default '',
  required_skills text[] not null default '{}',
  application_link text,
  apply_method text not null default '',
  prize_pool text not null default '',
  starts_at timestamptz not null,
  ends_at timestamptz not null,
  deadline timestamptz not null,
  posted_by text not null,
  created_by uuid not null references auth.users(id),
  image_path text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint opportunity_dates_valid check (ends_at >= starts_at)
);

alter table public.opportunities
  add column if not exists image_path text,
  add column if not exists updated_at timestamptz not null default now();

create table if not exists public.resumes (
  user_id uuid primary key references public.profiles(id) on delete cascade,
  resume_text text not null default '',
  updated_at timestamptz not null default now()
);

create table if not exists public.participations (
  user_id uuid not null references public.profiles(id) on delete cascade,
  opportunity_id uuid not null references public.opportunities(id) on delete cascade,
  status text not null check (status in ('interested', 'applied', 'participated')),
  updated_at timestamptz not null default now(),
  primary key (user_id, opportunity_id)
);

alter table public.participations
  add column if not exists updated_at timestamptz not null default now();

create table if not exists public.hype_votes (
  user_id uuid not null references public.profiles(id) on delete cascade,
  opportunity_id uuid not null references public.opportunities(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, opportunity_id)
);

create table if not exists public.site_settings (
  id boolean primary key default true check (id),
  site_name text not null,
  accent_color text not null,
  hero_headline text not null,
  hero_subheadline text not null,
  updated_at timestamptz not null default now()
);

create table if not exists public.campusbuddy_rate_limits (
  user_id uuid primary key references auth.users(id) on delete cascade,
  window_started_at timestamptz not null,
  request_count integer not null default 0
);

do $$
declare
  id_type text;
begin
  select data_type into id_type
  from information_schema.columns
  where table_schema = 'public'
    and table_name = 'site_settings'
    and column_name = 'id';

  if id_type = 'boolean' then
    insert into public.site_settings (id, site_name, accent_color, hero_headline, hero_subheadline)
    values (
      true,
      'CampusHub',
      '#F59E0B',
      'Find the opportunities that actually fit you.',
      'Internships, hackathons, scholarships and campus events ranked against your skills and academic trajectory—with plain-language reasoning on every match.'
    )
    on conflict (id) do nothing;
  elsif id_type in ('smallint', 'integer', 'bigint') then
    insert into public.site_settings (id, site_name, accent_color, hero_headline, hero_subheadline)
    values (
      1,
      'CampusHub',
      '#F59E0B',
      'Find the opportunities that actually fit you.',
      'Internships, hackathons, scholarships and campus events ranked against your skills and academic trajectory—with plain-language reasoning on every match.'
    )
    on conflict (id) do nothing;
  else
    raise exception 'Unsupported public.site_settings.id type: %', id_type;
  end if;
end
$$;

create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = public, pg_temp
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists opportunities_set_updated_at on public.opportunities;
create trigger opportunities_set_updated_at
before update on public.opportunities
for each row execute function public.set_updated_at();

drop trigger if exists profiles_set_updated_at on public.profiles;
create trigger profiles_set_updated_at
before update on public.profiles
for each row execute function public.set_updated_at();

drop trigger if exists participations_set_updated_at on public.participations;
create trigger participations_set_updated_at
before update on public.participations
for each row execute function public.set_updated_at();

create or replace function public.handle_new_auth_user()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  metadata jsonb := new.raw_user_meta_data;
  username_value text;
  age_value integer;
begin
  username_value := nullif(metadata ->> 'username', '');
  if username_value is null then
    username_value := left(
      coalesce(
        nullif(regexp_replace(split_part(coalesce(new.email, ''), '@', 1), '[^A-Za-z0-9._-]', '', 'g'), ''),
        'user'
      ),
      22
    ) || '_' || substr(new.id::text, 1, 7);
  end if;
  if length(username_value) < 3 then
    username_value := username_value || '_' || substr(new.id::text, 1, 8);
  end if;
  if coalesce(metadata ->> 'age', '') ~ '^[0-9]{1,3}$' then
    age_value := (metadata ->> 'age')::integer;
  end if;

  insert into public.profiles (
    id, username, email, full_name, age, course, semester, long_term_goal,
    interests, interest_tags, discoverable, linkedin_url, instagram_url, role
  )
  values (
    new.id,
    username_value,
    coalesce(new.email, ''),
    coalesce(metadata ->> 'full_name', ''),
    age_value,
    coalesce(metadata ->> 'course', ''),
    coalesce(metadata ->> 'semester', ''),
    coalesce(metadata ->> 'long_term_goal', ''),
    case when jsonb_typeof(metadata -> 'interests') = 'array'
      then array(select jsonb_array_elements_text(metadata -> 'interests'))
      else '{}'::text[] end,
    case when jsonb_typeof(metadata -> 'interest_tags') = 'array'
      then array(select jsonb_array_elements_text(metadata -> 'interest_tags'))
      else '{}'::text[] end,
    metadata ->> 'discoverable' = 'true',
    nullif(metadata ->> 'linkedin_url', ''),
    nullif(metadata ->> 'instagram_url', ''),
    'student'
  );
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_auth_user();

insert into public.profiles (
  id, username, email, full_name, age, course, semester, long_term_goal,
  interests, interest_tags, discoverable, linkedin_url, instagram_url, role
)
select
  u.id,
  left(
    coalesce(
      nullif(regexp_replace(u.raw_user_meta_data ->> 'username', '[^A-Za-z0-9._-]', '', 'g'), ''),
      nullif(regexp_replace(split_part(u.email, '@', 1), '[^A-Za-z0-9._-]', '', 'g'), ''),
      'user'
    ),
    22
  ) || '_' || substr(u.id::text, 1, 7),
  u.email,
  coalesce(u.raw_user_meta_data ->> 'full_name', ''),
  case
    when coalesce(u.raw_user_meta_data ->> 'age', '') ~ '^[0-9]{1,3}$'
      then (u.raw_user_meta_data ->> 'age')::integer
    else null
  end,
  coalesce(u.raw_user_meta_data ->> 'course', ''),
  coalesce(u.raw_user_meta_data ->> 'semester', ''),
  coalesce(u.raw_user_meta_data ->> 'long_term_goal', ''),
  case when jsonb_typeof(u.raw_user_meta_data -> 'interests') = 'array'
    then array(select jsonb_array_elements_text(u.raw_user_meta_data -> 'interests'))
    else '{}'::text[] end,
  case when jsonb_typeof(u.raw_user_meta_data -> 'interest_tags') = 'array'
    then array(select jsonb_array_elements_text(u.raw_user_meta_data -> 'interest_tags'))
    else '{}'::text[] end,
  u.raw_user_meta_data ->> 'discoverable' = 'true',
  nullif(u.raw_user_meta_data ->> 'linkedin_url', ''),
  nullif(u.raw_user_meta_data ->> 'instagram_url', ''),
  'student'
from auth.users u
where u.email is not null
on conflict (id) do nothing;

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select exists (
    select 1 from public.profiles
    where id = (select auth.uid()) and role = 'admin'
  );
$$;

create or replace function public.get_discoverable_profiles()
returns table (
  id uuid,
  full_name text,
  course text,
  semester text,
  interests text[],
  contact_link text,
  linkedin_url text,
  instagram_url text
)
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select
    p.id,
    p.full_name,
    p.course,
    p.semester,
    p.interests,
    p.contact_link,
    p.linkedin_url,
    p.instagram_url
  from public.profiles p
  where (select auth.uid()) is not null
    and p.discoverable
    and p.role = 'student'
    and p.id <> (select auth.uid())
  order by p.full_name
  limit 200;
$$;

create or replace function public.consume_campusbuddy_request()
returns boolean
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  current_user_id uuid := auth.uid();
  allowed boolean;
begin
  if current_user_id is null then
    raise exception 'Authentication required';
  end if;

  insert into public.campusbuddy_rate_limits (user_id, window_started_at, request_count)
  values (current_user_id, now(), 1)
  on conflict (user_id) do update
  set window_started_at = case
        when public.campusbuddy_rate_limits.window_started_at <= now() - interval '1 minute'
          then now()
        else public.campusbuddy_rate_limits.window_started_at
      end,
      request_count = case
        when public.campusbuddy_rate_limits.window_started_at <= now() - interval '1 minute'
          then 1
        else public.campusbuddy_rate_limits.request_count + 1
      end
  returning request_count <= 20 into allowed;

  return allowed;
end;
$$;

alter table public.profiles enable row level security;
alter table public.opportunities enable row level security;
alter table public.resumes enable row level security;
alter table public.participations enable row level security;
alter table public.hype_votes enable row level security;
alter table public.site_settings enable row level security;

drop policy if exists "Users read their own profile" on public.profiles;
create policy "Users read their own profile"
on public.profiles for select to authenticated
using (id = (select auth.uid()));

drop policy if exists "Users update their own profile" on public.profiles;
create policy "Users update their own profile"
on public.profiles for update to authenticated
using (id = (select auth.uid()))
with check (id = (select auth.uid()));

drop policy if exists "Public can read opportunities" on public.opportunities;
create policy "Public can read opportunities"
on public.opportunities for select to anon, authenticated
using (true);

drop policy if exists "Signed-in users can publish opportunities" on public.opportunities;
create policy "Signed-in users can publish opportunities"
on public.opportunities for insert to authenticated
with check (
  created_by = (select auth.uid())
  and posted_by = (
    select p.full_name from public.profiles p
    where p.id = (select auth.uid())
  )
  and (
    image_path is null
    or (
      type = 'event'
      and split_part(image_path, '/', 1) = (select auth.uid())::text
    )
  )
);

drop policy if exists "Admins update opportunities" on public.opportunities;
create policy "Admins update opportunities"
on public.opportunities for update to authenticated
using ((select public.is_admin()))
with check ((select public.is_admin()));

drop policy if exists "Admins delete opportunities" on public.opportunities;
create policy "Admins delete opportunities"
on public.opportunities for delete to authenticated
using ((select public.is_admin()));

drop policy if exists "Users manage their own resume" on public.resumes;
create policy "Users manage their own resume"
on public.resumes for all to authenticated
using (user_id = (select auth.uid()))
with check (user_id = (select auth.uid()));

drop policy if exists "Users manage their own participation" on public.participations;
create policy "Users manage their own participation"
on public.participations for all to authenticated
using (user_id = (select auth.uid()))
with check (user_id = (select auth.uid()));

drop policy if exists "Public can read hype counts" on public.hype_votes;
create policy "Public can read hype counts"
on public.hype_votes for select to anon, authenticated
using (true);

drop policy if exists "Users add their own hypes" on public.hype_votes;
create policy "Users add their own hypes"
on public.hype_votes for insert to authenticated
with check (user_id = (select auth.uid()));

drop policy if exists "Users remove their own hypes" on public.hype_votes;
create policy "Users remove their own hypes"
on public.hype_votes for delete to authenticated
using (user_id = (select auth.uid()));

drop policy if exists "Admins reset hypes" on public.hype_votes;
create policy "Admins reset hypes"
on public.hype_votes for delete to authenticated
using ((select public.is_admin()));

drop policy if exists "Public can read site settings" on public.site_settings;
create policy "Public can read site settings"
on public.site_settings for select to anon, authenticated
using (true);

drop policy if exists "Admins update site settings" on public.site_settings;
create policy "Admins update site settings"
on public.site_settings for update to authenticated
using ((select public.is_admin()))
with check ((select public.is_admin()));

revoke update on public.profiles from authenticated;
grant update (
  username, full_name, age, course, semester, long_term_goal, interests,
  interest_tags, discoverable, contact_link, linkedin_url, instagram_url
) on public.profiles to authenticated;

grant select on public.profiles to authenticated;
grant select on public.opportunities to anon, authenticated;
grant insert, update, delete on public.opportunities to authenticated;
grant select, insert, update, delete on public.resumes to authenticated;
grant select, insert, update, delete on public.participations to authenticated;
grant select on public.hype_votes to anon, authenticated;
grant insert, delete on public.hype_votes to authenticated;
grant select, update on public.site_settings to anon, authenticated;
revoke all on public.campusbuddy_rate_limits from public, anon, authenticated;
grant execute on function public.is_admin() to authenticated;
revoke all on function public.get_discoverable_profiles() from public, anon;
revoke all on function public.consume_campusbuddy_request() from public, anon;
grant execute on function public.get_discoverable_profiles() to authenticated;
grant execute on function public.consume_campusbuddy_request() to authenticated;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('event-images', 'event-images', true, 5242880, array['image/jpeg'])
on conflict (id) do update
set public = excluded.public,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Public can view event images" on storage.objects;
create policy "Public can view event images"
on storage.objects for select to anon, authenticated
using (bucket_id = 'event-images');

drop policy if exists "Users upload event images to their own folder" on storage.objects;
create policy "Users upload event images to their own folder"
on storage.objects for insert to authenticated
with check (
  bucket_id = 'event-images'
  and (storage.foldername(name))[1] = (select auth.uid())::text
);

drop policy if exists "Owners and admins delete event images" on storage.objects;
create policy "Owners and admins delete event images"
on storage.objects for delete to authenticated
using (
  bucket_id = 'event-images'
  and (
    (storage.foldername(name))[1] = (select auth.uid())::text
    or (select public.is_admin())
  )
);
