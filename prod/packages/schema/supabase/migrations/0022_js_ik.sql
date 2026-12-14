-- JS Ecosystem · 0022 JS İK (Kolay İK'dan taşınan personel arşivi)
-- A) hr_people        : aktif + ayrılmış tüm personel (tipli alanlar; kaynak = kolayik)
-- B) hr_sensitive     : TCKN, doğum tarihi, adres, telefon, kan grubu, ücret vb. — AES-GCM şifreli tek alan (INTEGRATIONS_ENC_KEY).
--                       authenticated rolüne HİÇBİR yetki yok; yalnızca yönetim paneli sunucusu (servis rolü) okur ve her görüntüleme hr_access_log'a yazılır.
-- C) hr_files / hr_leaves / hr_trainings : belgeler (özel 'hr-files' kovası), izinler, eğitimler
-- D) hr_access_log    : hassas veri görüntüleme / belge indirme kaydı
-- E) hr_import_runs   : aktarım çalıştırmaları (adım, sayaçlar, hata)
-- Okuma (A, C, E): owner / org_admin / hr. Yazma: yalnızca servis rolü. İdempotent.

/* ───────── A) hr_people ───────── */
create table if not exists public.hr_people (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references public.organizations(id) on delete cascade,
  source text not null default 'kolayik',
  source_id text not null,
  status text not null default 'active' check (status in ('active','terminated')),
  first_name text not null default '',
  last_name text not null default '',
  work_email text,
  title text,                                   -- Unvan
  department text,                              -- Departman
  branch text,                                  -- Şube
  company text,                                 -- Şirket
  manager_source_id text,                       -- Kolay İK yönetici kimliği
  manager_id uuid references public.hr_people(id) on delete set null,
  employment_start date,
  employment_end date,
  contract_type text,
  unit_history jsonb not null default '[]'::jsonb,   -- [{company, branch, department, title, manager_source_id, start, end}]
  linkedin_url text,
  employee_id uuid references public.employees(id) on delete set null,   -- JS Workspace çalışan kartı bağı
  extra jsonb not null default '{}'::jsonb,      -- hassas olmayan diğer alanlar (cinsiyet, uyruk, eğitim düzeyi …)
  imported_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (org_id, source, source_id)
);
create index if not exists hr_people_org_status_idx on public.hr_people (org_id, status, last_name);

/* ───────── B) hr_sensitive ───────── */
create table if not exists public.hr_sensitive (
  person_id uuid primary key references public.hr_people(id) on delete cascade,
  org_id uuid not null references public.organizations(id) on delete cascade,
  data_enc text not null,                        -- 'enc:v1:…'
  updated_at timestamptz not null default now()
);

/* ───────── C) hr_files / hr_leaves / hr_trainings ───────── */
create table if not exists public.hr_files (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references public.organizations(id) on delete cascade,
  person_id uuid not null references public.hr_people(id) on delete cascade,
  source_id text not null,
  folder text not null default '',
  filename text not null,
  size_bytes bigint,
  storage_path text,                             -- 'hr-files' kovasında '<org_id>/<person_id>/<source_id>-<ad>'; null = henüz indirilmedi
  source_created_at timestamptz,
  created_at timestamptz not null default now(),
  unique (org_id, person_id, source_id)
);
create index if not exists hr_files_person_idx on public.hr_files (person_id);

create table if not exists public.hr_leaves (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references public.organizations(id) on delete cascade,
  person_id uuid not null references public.hr_people(id) on delete cascade,
  source_id text not null,
  leave_type text not null default '',
  starts_on date,
  ends_on date,
  days numeric,
  status text not null default '',
  note text,
  raw jsonb not null default '{}'::jsonb,
  unique (org_id, source_id)
);
create index if not exists hr_leaves_person_idx on public.hr_leaves (person_id, starts_on desc);

create table if not exists public.hr_trainings (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references public.organizations(id) on delete cascade,
  person_id uuid not null references public.hr_people(id) on delete cascade,
  source_id text not null,
  name text not null default '',
  starts_on date,
  ends_on date,
  status text not null default '',
  raw jsonb not null default '{}'::jsonb,
  unique (org_id, person_id, source_id)
);

/* ───────── D) hr_access_log ───────── */
create table if not exists public.hr_access_log (
  id bigint generated always as identity primary key,
  org_id uuid not null references public.organizations(id) on delete cascade,
  actor uuid not null,
  person_id uuid references public.hr_people(id) on delete set null,
  action text not null,                          -- 'sensitive.view' | 'file.download' | 'import.run'
  meta jsonb not null default '{}'::jsonb,
  at timestamptz not null default now()
);
create index if not exists hr_access_log_org_idx on public.hr_access_log (org_id, at desc);

/* ───────── E) hr_import_runs ───────── */
create table if not exists public.hr_import_runs (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references public.organizations(id) on delete cascade,
  started_by uuid not null,
  source text not null default 'kolayik',
  step text not null default 'people',
  status text not null default 'running' check (status in ('running','done','error')),
  stats jsonb not null default '{}'::jsonb,
  error text,
  started_at timestamptz not null default now(),
  finished_at timestamptz
);

/* ───────── RLS ───────── */
alter table public.hr_people      enable row level security;
alter table public.hr_sensitive   enable row level security;
alter table public.hr_files       enable row level security;
alter table public.hr_leaves      enable row level security;
alter table public.hr_trainings   enable row level security;
alter table public.hr_access_log  enable row level security;
alter table public.hr_import_runs enable row level security;

drop policy if exists hr_people_r on public.hr_people;
create policy hr_people_r on public.hr_people for select using (core.has_role(org_id, array['owner','org_admin','hr']::core.app_role[]));
drop policy if exists hr_files_r on public.hr_files;
create policy hr_files_r on public.hr_files for select using (core.has_role(org_id, array['owner','org_admin','hr']::core.app_role[]));
drop policy if exists hr_leaves_r on public.hr_leaves;
create policy hr_leaves_r on public.hr_leaves for select using (core.has_role(org_id, array['owner','org_admin','hr']::core.app_role[]));
drop policy if exists hr_trainings_r on public.hr_trainings;
create policy hr_trainings_r on public.hr_trainings for select using (core.has_role(org_id, array['owner','org_admin','hr']::core.app_role[]));
drop policy if exists hr_import_runs_r on public.hr_import_runs;
create policy hr_import_runs_r on public.hr_import_runs for select using (core.has_role(org_id, array['owner','org_admin']::core.app_role[]));
drop policy if exists hr_access_log_r on public.hr_access_log;
create policy hr_access_log_r on public.hr_access_log for select using (core.has_role(org_id, array['owner']::core.app_role[]));
-- hr_sensitive: bilerek politika YOK → authenticated hiçbir satırı göremez.

revoke all on public.hr_sensitive from authenticated, anon;
revoke insert, update, delete on public.hr_people, public.hr_files, public.hr_leaves, public.hr_trainings, public.hr_access_log, public.hr_import_runs from authenticated, anon;
grant select on public.hr_people, public.hr_files, public.hr_leaves, public.hr_trainings, public.hr_access_log, public.hr_import_runs to authenticated;
grant select, insert, update, delete on public.hr_people, public.hr_sensitive, public.hr_files, public.hr_leaves, public.hr_trainings, public.hr_access_log, public.hr_import_runs to service_role;
grant usage on sequence public.hr_access_log_id_seq to service_role;

/* ───────── Storage: özel 'hr-files' kovası (50 MB) — authenticated için politika YOK; indirme yalnızca sunucunun ürettiği kısa ömürlü imzalı bağlantıyla. ───────── */
insert into storage.buckets (id, name, public, file_size_limit)
values ('hr-files', 'hr-files', false, 52428800)
on conflict (id) do update set public = false, file_size_limit = excluded.file_size_limit;
