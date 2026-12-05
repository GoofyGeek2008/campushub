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
    or split_part(image_path, '/', 1) = (select auth.uid())::text
  )
);
