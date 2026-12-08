-- =============================================================================
--  Vargas Cuts · Esquema de base de datos (Supabase / Postgres)
--
--  Cómo usarlo: Supabase → SQL Editor → New query → pega todo y ejecuta (Run).
--  Es seguro ejecutarlo en un proyecto nuevo. Después ejecuta seed.sql.
--
--  Fechas: las citas y bloqueos se guardan en UTC (timestamptz).
--          Los horarios semanales (time) están en hora local de Cancún.
-- =============================================================================

-- btree_gist permite combinar "=" con "&&" en los exclusion constraints.
create extension if not exists btree_gist;

-- Rango de horas del día (time), para evitar rangos de horario empalmados.
do $$
begin
  if not exists (select 1 from pg_type where typname = 'timerange') then
    create type public.timerange as range (subtype = time);
  end if;
end$$;

-- -----------------------------------------------------------------------------
-- Barberos
-- Hoy hay uno solo. Las demás tablas apuntan a él por defecto, así que agregar
-- más barberos en el futuro no requiere migrar datos.
-- -----------------------------------------------------------------------------
create table if not exists public.barberos (
  id         uuid primary key default gen_random_uuid(),
  nombre     text not null,
  activo     boolean not null default true,
  created_at timestamptz not null default now()
);

insert into public.barberos (id, nombre)
values ('00000000-0000-0000-0000-000000000001', 'Vargas')
on conflict (id) do nothing;

-- -----------------------------------------------------------------------------
-- Administradores: usuarios de Supabase Auth con acceso al panel.
-- (Así, aunque alguien lograra crear una cuenta, no tendría acceso a nada.)
-- -----------------------------------------------------------------------------
create table if not exists public.administradores (
  user_id    uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);

-- true si el usuario de la sesión actual es administrador.
create or replace function public.es_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.administradores where user_id = (select auth.uid())
  );
$$;

-- -----------------------------------------------------------------------------
-- Servicios
-- -----------------------------------------------------------------------------
create table if not exists public.servicios (
  id           uuid primary key default gen_random_uuid(),
  nombre       text not null check (char_length(nombre) between 2 and 80),
  descripcion  text check (char_length(descripcion) <= 300),
  precio       numeric(10, 2) not null check (precio >= 0),
  duracion_min integer not null check (duracion_min between 5 and 480),
  activo       boolean not null default true,
  orden        integer not null default 0,
  created_at   timestamptz not null default now()
);

-- -----------------------------------------------------------------------------
-- Horario semanal: varios rangos por día (p. ej. 10–14 y 15–20 para la comida).
-- Un día sin filas = cerrado.
-- -----------------------------------------------------------------------------
create table if not exists public.horarios (
  id          uuid primary key default gen_random_uuid(),
  barbero_id  uuid not null default '00000000-0000-0000-0000-000000000001'
              references public.barberos (id) on delete cascade,
  dia_semana  smallint not null check (dia_semana between 0 and 6), -- 0 = domingo
  hora_inicio time not null,
  hora_fin    time not null,
  check (hora_fin > hora_inicio),
  constraint horarios_sin_empalmes exclude using gist (
    barbero_id with =,
    dia_semana with =,
    public.timerange(hora_inicio, hora_fin, '[)') with &&
  )
);

-- -----------------------------------------------------------------------------
-- Bloqueos: vacaciones, comida, imprevistos.
-- -----------------------------------------------------------------------------
create table if not exists public.bloqueos (
  id         uuid primary key default gen_random_uuid(),
  barbero_id uuid not null default '00000000-0000-0000-0000-000000000001'
             references public.barberos (id) on delete cascade,
  inicio     timestamptz not null,
  fin        timestamptz not null,
  motivo     text check (char_length(motivo) <= 120),
  created_at timestamptz not null default now(),
  check (fin > inicio)
);

create index if not exists bloqueos_rango_idx
  on public.bloqueos using gist (barbero_id, tstzrange(inicio, fin, '[)'));

-- -----------------------------------------------------------------------------
-- Citas
-- -----------------------------------------------------------------------------
create table if not exists public.citas (
  id                uuid primary key default gen_random_uuid(),
  barbero_id        uuid not null default '00000000-0000-0000-0000-000000000001'
                    references public.barberos (id),
  servicio_id       uuid not null references public.servicios (id) on delete restrict,
  cliente_nombre    text not null check (char_length(cliente_nombre) between 2 and 80),
  cliente_telefono  text not null check (cliente_telefono ~ '^[0-9]{10}$'),
  -- Precio al momento de agendar (si luego cambia el precio, la cita conserva el suyo).
  precio            numeric(10, 2) not null check (precio >= 0),
  inicio            timestamptz not null,
  fin               timestamptz not null,
  estado            text not null default 'confirmada'
                    check (estado in ('confirmada', 'cancelada', 'completada', 'no_asistio')),
  token_cancelacion uuid not null unique default gen_random_uuid(),
  created_at        timestamptz not null default now(),
  check (fin > inicio),
  -- Dos citas confirmadas del mismo barbero no pueden empalmarse.
  -- Si se viola, Postgres responde con el código 23P01 (exclusion_violation).
  constraint citas_sin_empalmes exclude using gist (
    barbero_id with =,
    tstzrange(inicio, fin, '[)') with &&
  ) where (estado in ('confirmada'))
);

create index if not exists citas_inicio_idx on public.citas (inicio);

-- =============================================================================
--  Row Level Security
--  - anon (público): solo LEE servicios activos y horarios.
--  - administradores: acceso completo.
--  - citas y bloqueos NO son accesibles para el público: el servidor de Next.js
--    usa la service role key (que ignora RLS) para crear/cancelar citas y para
--    calcular horarios libres.
-- =============================================================================
alter table public.barberos        enable row level security;
alter table public.administradores enable row level security;
alter table public.servicios       enable row level security;
alter table public.horarios        enable row level security;
alter table public.bloqueos        enable row level security;
alter table public.citas           enable row level security;

-- Limpia políticas previas para poder volver a ejecutar este archivo.
do $$
declare p record;
begin
  for p in
    select policyname, tablename from pg_policies
    where schemaname = 'public'
      and tablename in ('barberos','administradores','servicios','horarios','bloqueos','citas')
  loop
    execute format('drop policy %I on public.%I', p.policyname, p.tablename);
  end loop;
end$$;

-- Público
create policy "publico_lee_servicios_activos" on public.servicios
  for select to anon, authenticated using (activo);

create policy "publico_lee_horarios" on public.horarios
  for select to anon, authenticated using (true);

-- Administradores (el barbero)
create policy "admin_servicios"  on public.servicios  for all to authenticated
  using (public.es_admin()) with check (public.es_admin());
create policy "admin_horarios"   on public.horarios   for all to authenticated
  using (public.es_admin()) with check (public.es_admin());
create policy "admin_bloqueos"   on public.bloqueos   for all to authenticated
  using (public.es_admin()) with check (public.es_admin());
create policy "admin_citas"      on public.citas      for all to authenticated
  using (public.es_admin()) with check (public.es_admin());
create policy "admin_barberos"   on public.barberos   for all to authenticated
  using (public.es_admin()) with check (public.es_admin());
create policy "admin_se_ve"      on public.administradores for select to authenticated
  using (user_id = (select auth.uid()));

-- es_admin() solo la necesitan los usuarios con sesión.
revoke execute on function public.es_admin() from public, anon;
grant execute on function public.es_admin() to authenticated;
