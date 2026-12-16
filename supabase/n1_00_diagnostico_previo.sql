-- =====================================================================
-- NIVEL 1 · PASO 0 (SOLO LECTURA): DIAGNÓSTICO PREVIO EN UNA SOLA TABLA
-- Devuelve en un único resultado:
--   1) Conteo de inscritos en Nivel 1 (enrolled_courses)
--   2) Conteo de avance en user_progress para Nivel 1
--   3) Todas las políticas RLS de courses, modules, lessons,
--      enrolled_courses y storage.objects
-- No modifica ningún dato ni muestra datos personales de alumnos.
-- =====================================================================

SELECT
  '1_conteo'::text AS seccion,
  'public.enrolled_courses'::text AS tabla,
  'inscritos_n1'::text AS nombre,
  'COUNT'::text AS accion,
  (
    SELECT count(*)::text
    FROM public.enrolled_courses
    WHERE course_id = 'c0000000-0000-0000-0000-000000000006'
  ) AS detalle,
  ''::text AS control

UNION ALL

SELECT
  '1_conteo',
  'public.user_progress',
  'avance_user_progress_n1',
  'COUNT',
  (
    SELECT count(*)::text
    FROM public.user_progress up
    JOIN public.lessons l ON l.id = up.lesson_id
    JOIN public.modules m ON m.id = l.module_id
    WHERE m.course_id = 'c0000000-0000-0000-0000-000000000006'
  ),
  ''

UNION ALL

SELECT
  '2_politicas_db',
  schemaname || '.' || tablename,
  policyname,
  cmd::text,
  COALESCE(qual, ''),
  COALESCE(with_check, '')
FROM pg_policies
WHERE schemaname = 'public'
  AND tablename IN ('courses', 'modules', 'lessons', 'enrolled_courses')

UNION ALL

SELECT
  '3_politicas_storage',
  schemaname || '.' || tablename,
  policyname,
  cmd::text,
  COALESCE(qual, ''),
  COALESCE(with_check, '')
FROM pg_policies
WHERE schemaname = 'storage'
  AND tablename = 'objects'

ORDER BY seccion, tabla, accion, nombre;
