-- 1) First add the user: Authentication > Users > Add user (tick Auto Confirm).
-- 2) Then run this whole file in the SQL Editor.
create or replace function is_admin() returns boolean
language sql security definer stable set search_path = public as $$
  select exists (select 1 from profiles where id = auth.uid() and role = 'admin')
$$;
drop policy if exists admin_profiles on profiles;
create policy admin_profiles on profiles for select using (is_admin());
drop policy if exists admin_classrooms on classrooms;
create policy admin_classrooms on classrooms for all using (is_admin()) with check (is_admin());
drop policy if exists admin_codes on classroom_invite_codes;
create policy admin_codes on classroom_invite_codes for all using (is_admin()) with check (is_admin());
drop policy if exists admin_posts on classroom_posts;
create policy admin_posts on classroom_posts for all using (is_admin()) with check (is_admin());
grant delete on classrooms to authenticated;

update profiles set role = 'admin' where email = 'austinanimations1228@gmail.com';
select email, role from profiles where email = 'austinanimations1228@gmail.com';
