-- =====================================================================
-- NIVEL 1 · PASO 1: RESPALDO PREVIO EN ESQUEMA PRIVADO (SIN SOBRESCRIBIR)
-- NO borra respaldos existentes: si cualquiera de las tablas ya existe,
-- el script se detiene inmediatamente con un error.
-- Incluye: courses, modules, lessons, user_progress y enrolled_courses.
-- =====================================================================

BEGIN;

CREATE SCHEMA IF NOT EXISTS private_backups;
REVOKE ALL ON SCHEMA private_backups FROM PUBLIC, anon, authenticated;

-- Detener con error si ya existe cualquier tabla de respaldo previo del Nivel 1
DO $$
BEGIN
  IF to_regclass('private_backups.backup_n1_course') IS NOT NULL
     OR to_regclass('private_backups.backup_n1_modules') IS NOT NULL
     OR to_regclass('private_backups.backup_n1_lessons') IS NOT NULL
     OR to_regclass('private_backups.backup_n1_progress') IS NOT NULL
     OR to_regclass('private_backups.backup_n1_enrollments') IS NOT NULL THEN
    RAISE EXCEPTION 'Ya existe un respaldo previo del Nivel 1 en private_backups. Operación detenida para no sobrescribirlo.';
  END IF;
END $$;

CREATE TABLE private_backups.backup_n1_course AS
SELECT * FROM public.courses
WHERE id = 'c0000000-0000-0000-0000-000000000006';

CREATE TABLE private_backups.backup_n1_modules AS
SELECT * FROM public.modules
WHERE course_id = 'c0000000-0000-0000-0000-000000000006';

CREATE TABLE private_backups.backup_n1_lessons AS
SELECT l.*
FROM public.lessons l
JOIN public.modules m ON m.id = l.module_id
WHERE m.course_id = 'c0000000-0000-0000-0000-000000000006';

CREATE TABLE private_backups.backup_n1_progress AS
SELECT up.*
FROM public.user_progress up
JOIN private_backups.backup_n1_lessons l ON l.id = up.lesson_id;

CREATE TABLE private_backups.backup_n1_enrollments AS
SELECT id, user_id, course_id, progress, last_lesson_id, completed, enrolled_at
FROM public.enrolled_courses
WHERE course_id = 'c0000000-0000-0000-0000-000000000006';

-- Doble blindaje: activar RLS sin políticas en todas las tablas de respaldo
ALTER TABLE private_backups.backup_n1_course ENABLE ROW LEVEL SECURITY;
ALTER TABLE private_backups.backup_n1_modules ENABLE ROW LEVEL SECURITY;
ALTER TABLE private_backups.backup_n1_lessons ENABLE ROW LEVEL SECURITY;
ALTER TABLE private_backups.backup_n1_progress ENABLE ROW LEVEL SECURITY;
ALTER TABLE private_backups.backup_n1_enrollments ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON ALL TABLES IN SCHEMA private_backups FROM PUBLIC, anon, authenticated;

COMMIT;
