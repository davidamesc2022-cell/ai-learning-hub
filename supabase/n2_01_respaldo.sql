-- =====================================================================
-- NIVEL 2 · PASO 1: RESPALDO PREVIO COMPLETO
-- Ejecutar ANTES de n2_03_actualizar_curso_n2.sql en Supabase SQL Editor.
-- Permite restaurar todo usando supabase/n2_rollback.sql si fuera necesario.
-- =====================================================================

BEGIN;

DROP TABLE IF EXISTS public.backup_n2_course;
DROP TABLE IF EXISTS public.backup_n2_modules;
DROP TABLE IF EXISTS public.backup_n2_lessons;
DROP TABLE IF EXISTS public.backup_n2_progress;

CREATE TABLE public.backup_n2_course AS
SELECT * FROM public.courses
WHERE id = 'c0000000-0000-0000-0000-000000000007';

CREATE TABLE public.backup_n2_modules AS
SELECT * FROM public.modules
WHERE course_id = 'c0000000-0000-0000-0000-000000000007';

CREATE TABLE public.backup_n2_lessons AS
SELECT l.*
FROM public.lessons l
JOIN public.modules m ON m.id = l.module_id
WHERE m.course_id = 'c0000000-0000-0000-0000-000000000007';

CREATE TABLE public.backup_n2_progress AS
SELECT up.*
FROM public.user_progress up
JOIN public.backup_n2_lessons l ON l.id = up.lesson_id;

COMMIT;
