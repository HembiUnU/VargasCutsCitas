-- =============================================================================
--  Vargas Cuts · Datos iniciales
--  Ejecuta este archivo DESPUÉS de schema.sql. Puedes ejecutarlo varias veces:
--  no duplica datos.
-- =============================================================================

-- Servicios ------------------------------------------------------------------
insert into public.servicios (id, nombre, descripcion, precio, duracion_min, activo, orden) values
  ('11111111-1111-1111-1111-000000000001', 'Corte básico',
   'Corte a máquina y tijera, lavado y peinado.', 135, 30, true, 1),
  ('11111111-1111-1111-1111-000000000002', 'Fade / Corte clásico',
   'Degradado a detalle o corte clásico con acabado a navaja.', 170, 45, true, 2)
on conflict (id) do nothing;

-- Horario: lunes a domingo de 10:00 a 20:00 (hora de Cancún) -----------------
-- dia_semana: 0 = domingo, 1 = lunes, … 6 = sábado
insert into public.horarios (dia_semana, hora_inicio, hora_fin)
select d, '10:00', '20:00'
from generate_series(0, 6) as d
where not exists (select 1 from public.horarios where dia_semana = d);

-- Ejemplo de horario con hora de comida (descomenta y ajusta si lo necesitas):
-- delete from public.horarios where dia_semana = 1;
-- insert into public.horarios (dia_semana, hora_inicio, hora_fin) values
--   (1, '10:00', '14:00'),
--   (1, '15:00', '20:00');

-- Ejemplo de bloqueo (vacaciones del 24 al 25 de diciembre, hora de Cancún):
-- insert into public.bloqueos (inicio, fin, motivo) values
--   ('2026-12-24 00:00-05', '2026-12-26 00:00-05', 'Navidad');

-- =============================================================================
--  Dar acceso al panel al barbero
--  1) Crea el usuario en Authentication → Users → Add user (email + contraseña).
--  2) Cambia el correo y ejecuta:
-- =============================================================================
-- insert into public.administradores (user_id)
-- select id from auth.users where email = 'barbero@ejemplo.com'
-- on conflict do nothing;
