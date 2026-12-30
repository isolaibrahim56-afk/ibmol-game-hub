create table if not exists public.admin_allowlist (
  email text primary key check (email = lower(trim(email))),
  role text not null default 'admin' check (role in ('owner', 'admin')),
  created_at timestamptz not null default now()
);

create unique index if not exists admin_allowlist_single_owner
  on public.admin_allowlist (role)
  where role = 'owner';

alter table public.admin_allowlist enable row level security;

create or replace function public.current_admin_role()
returns text
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select allowlist.role
  from public.admin_allowlist as allowlist
  where allowlist.email = lower(coalesce(auth.jwt() ->> 'email', ''))
    and exists (
      select 1
      from auth.users as auth_user
      where auth_user.id = auth.uid()
        and auth_user.email_confirmed_at is not null
        and lower(auth_user.email) = allowlist.email
    )
  limit 1
$$;

revoke all on function public.current_admin_role() from public, anon;
grant execute on function public.current_admin_role() to authenticated;

revoke all on public.admin_allowlist from public, anon, authenticated;
grant select, insert, delete on public.admin_allowlist to authenticated;

create policy "owner can view admin allowlist"
  on public.admin_allowlist
  for select
  to authenticated
  using (public.current_admin_role() = 'owner');

create policy "owner can add administrators"
  on public.admin_allowlist
  for insert
  to authenticated
  with check (
    public.current_admin_role() = 'owner'
    and role = 'admin'
    and email = lower(trim(email))
  );

create policy "owner can remove administrators"
  on public.admin_allowlist
  for delete
  to authenticated
  using (public.current_admin_role() = 'owner' and role = 'admin');
