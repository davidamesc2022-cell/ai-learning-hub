-- =====================================================================
-- NIVEL 2 · ROLLBACK (RESTAURACIÓN DESDE RESPALDO)
-- Usar SOLO si deseas deshacer el cambio y volver exactamente al estado
-- guardado por supabase/n2_01_respaldo.sql.
-- =====================================================================

BEGIN;

-- 1. Eliminar módulos y lecciones nuevas del Nivel 2
DELETE FROM public.lessons
WHERE module_id IN (
  SELECT id FROM public.modules
  WHERE course_id = 'c0000000-0000-0000-0000-000000000007'
);

DELETE FROM public.modules
WHERE course_id = 'c0000000-0000-0000-0000-000000000007';

-- 2. Restaurar ficha del curso Nivel 2
UPDATE public.courses c
SET
  title            = b.title,
  description      = b.description,
  long_description = b.long_description,
  price            = b.price,
  is_free          = b.is_free,
  duration         = b.duration,
  lessons_count    = b.lessons_count,
  what_you_learn   = b.what_you_learn,
  requirements     = b.requirements,
  for_who          = b.for_who
FROM public.backup_n2_course b
WHERE c.id = b.id;

-- 3. Restaurar módulos, lecciones y progreso
INSERT INTO public.modules SELECT * FROM public.backup_n2_modules;
INSERT INTO public.lessons SELECT * FROM public.backup_n2_lessons;
INSERT INTO public.user_progress SELECT * FROM public.backup_n2_progress
ON CONFLICT (id) DO NOTHING;

COMMIT;
