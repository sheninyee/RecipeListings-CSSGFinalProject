-- Run once in a new Supabase project's SQL Editor.

create table public.example (
  id bigint generated always as identity primary key,
  title text not null,
  created_at timestamptz not null default now()
);

create table public.profile (
  id bigint generated always as identity primary key,
  auth_user_id uuid unique references auth.users(id) on delete set null,
  email text not null,
  name text,
  created_at timestamptz not null default now(),
  deleted_at timestamptz,
  is_demo boolean not null default false
);

create table public.recipe (
  id bigint generated always as identity primary key,
  profile_id bigint not null references public.profile(id),
  title text not null,
  description text,
  ingredients text,
  tools text,
  time_needed text,
  serving_size text,
  steps text,
  image_path text,
  created_at timestamptz not null default now(),
  last_edited_at timestamptz not null default now(),
  deleted_at timestamptz
);

-- Create a profile row whenever someone signs up through Supabase Auth.
create function public.handle_new_auth_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profile (auth_user_id, email)
  values (new.id, new.email);
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_auth_user();

-- The backend uses the service role key to access these tables.
alter table public.example enable row level security;
alter table public.profile enable row level security;
alter table public.recipe enable row level security;

grant select, insert, update, delete on table public.example to service_role;
grant select, insert, update, delete on table public.profile to service_role;
grant select, insert, update, delete on table public.recipe to service_role;

-- Store recipe images in a public bucket, with authenticated uploads in folder 1.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('recipe-images', 'recipe-images', true, 5242880, array['image/jpeg', 'image/png', 'image/webp']);

create policy "Recipe images are public to read"
  on storage.objects for select to public
  using (bucket_id = 'recipe-images');

create policy "Authenticated users can upload profile 1 recipe images"
  on storage.objects for insert to authenticated
  with check (bucket_id = 'recipe-images' and (storage.foldername(name))[1] = '1');
