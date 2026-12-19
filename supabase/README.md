# Supabase Database Migrations

This directory contains PostgreSQL migrations for Autonomix.

## Applying Migrations

Using the Supabase CLI (recommended):

```bash
supabase link --project-ref <your-project-ref>
supabase db push
```

Or run the SQL file directly in the Supabase Dashboard **SQL Editor**:

1. `migrations/20261219000000_init_mvp.sql`

## Security Model (RLS)

Row-Level Security is enabled on all application tables:

- `public.profiles`: Users can read and update only their own row (`auth.uid() = id`).
- `public.projects`: Users can select, insert, update, and delete only projects where `owner_id = auth.uid()`.
- `public.tasks`: Users can select, insert, update, and delete only tasks belonging to a project they own.

## Rollback Note

To revert the initial MVP migration in a disposable/development database (destructive — **never** run against production data without a verified backup):

```sql
drop trigger if exists on_auth_user_created on auth.users;
drop function if exists public.handle_new_user();
drop table if exists public.tasks;
drop table if exists public.projects;
drop table if exists public.profiles;
drop function if exists public.set_updated_at();
```
