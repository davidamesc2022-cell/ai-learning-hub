-- =====================================================================
-- PASO 1: Actualizar "32 Casos" / "32 casos" por "31 Casos" / "31 casos"
--         en el curso Claude Laboratorio (Nivel 2)
-- IMPORTANTE: Revisar y ejecutar manualmente en el SQL Editor de Supabase
-- =====================================================================

BEGIN;

-- 1. Actualizar todos los campos de texto del curso Nivel 2
UPDATE public.courses
SET
  title            = replace(replace(title, '32 Casos', '31 Casos'), '32 casos', '31 casos'),
  description      = replace(replace(description, '32 Casos', '31 Casos'), '32 casos', '31 casos'),
  long_description = replace(replace(long_description, '32 Casos', '31 Casos'), '32 casos', '31 casos'),
  what_you_learn   = ARRAY(
    SELECT replace(replace(item, '32 Casos', '31 Casos'), '32 casos', '31 casos')
    FROM unnest(COALESCE(what_you_learn, ARRAY[]::text[])) AS item
  )
WHERE id = 'c0000000-0000-0000-0000-000000000007';

-- 2. Actualizar módulos del curso Nivel 2 (si alguno menciona 32 casos)
UPDATE public.modules
SET
  title = replace(replace(title, '32 Casos', '31 Casos'), '32 casos', '31 casos')
WHERE course_id = 'c0000000-0000-0000-0000-000000000007';

-- 3. Actualizar lecciones del curso Nivel 2
UPDATE public.lessons
SET
  title       = replace(replace(title, '32 Casos', '31 Casos'), '32 casos', '31 casos'),
  description = replace(replace(description, '32 Casos', '31 Casos'), '32 casos', '31 casos')
WHERE module_id IN (
  SELECT id FROM public.modules
  WHERE course_id = 'c0000000-0000-0000-0000-000000000007'
);

COMMIT;
