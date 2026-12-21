-- Lets a user delete their own account and everything tied to it (profile and events cascade).
-- Required by the app stores for apps that create accounts, including anonymous ones.
create or replace function public.delete_me()
returns void
language sql
security definer
set search_path = ''
as $$
  delete from auth.users where id = auth.uid();
$$;

revoke all on function public.delete_me() from public, anon;
grant execute on function public.delete_me() to authenticated;
