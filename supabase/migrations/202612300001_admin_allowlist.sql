insert into public.admin_allowlist (email, role)
values ('isolaibrahim56@gmail.com', 'owner')
on conflict (email) do update set role = 'owner';


