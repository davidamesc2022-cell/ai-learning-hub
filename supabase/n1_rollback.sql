-- =====================================================================
-- NIVEL 1 · ROLLBACK COMPLETO (RESTAURACIÓN EXACTA AL ESTADO ORIGINAL)
-- Devuelve el curso c0000000-0000-0000-0000-000000000006 exactamente a
-- como estaba antes de n1_03_actualizar_curso_n1_borrador.sql:
-- ficha (incluido is_published = true), módulos, lecciones, progreso y
-- punteros last_lesson_id en enrolled_courses.
-- =====================================================================

BEGIN;

-- 1. Eliminar módulos y lecciones nuevas del Nivel 1
DELETE FROM public.lessons
WHERE module_id IN (
  SELECT id FROM public.modules
  WHERE course_id = 'c0000000-0000-0000-0000-000000000006'
);

DELETE FROM public.modules
WHERE course_id = 'c0000000-0000-0000-0000-000000000006';

-- 2. Restaurar exactamente todos los campos de la ficha del curso Nivel 1
UPDATE public.courses c
SET
  title            = b.title,
  description      = b.description,
  long_description = b.long_description,
  category         = b.category,
  category_label   = b.category_label,
  level            = b.level,
  price            = b.price,
  is_free          = b.is_free,
  is_published     = true,
  rating           = b.rating,
  students         = b.students,
  instructor       = b.instructor,
  duration         = b.duration,
  lessons_count    = b.lessons_count,
  thumbnail        = b.thumbnail,
  is_new           = b.is_new,
  is_popular       = b.is_popular,
  what_you_learn   = b.what_you_learn,
  requirements     = b.requirements,
  for_who          = b.for_who
FROM private_backups.backup_n1_course b
WHERE c.id = b.id;

-- 3. Restaurar módulos, lecciones y progreso originales (user_progress)
INSERT INTO public.modules SELECT * FROM private_backups.backup_n1_modules;
INSERT INTO public.lessons SELECT * FROM private_backups.backup_n1_lessons;
INSERT INTO public.user_progress SELECT * FROM private_backups.backup_n1_progress
ON CONFLICT (id) DO NOTHING;

-- 4. Restaurar last_lesson_id / progress / completed en enrolled_courses
UPDATE public.enrolled_courses ec
SET
  progress       = b.progress,
  last_lesson_id = b.last_lesson_id,
  completed      = b.completed
FROM private_backups.backup_n1_enrollments b
WHERE ec.id = b.id;

COMMIT;
