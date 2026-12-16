-- =====================================================================
-- TODOS LOS CURSOS: Respaldar y poner students = 0 y rating = 0
-- NO cambia ningún otro dato de los cursos.
-- NO sobrescribe respaldos previos: si la tabla ya existe, se detiene.
-- =====================================================================

BEGIN;

CREATE SCHEMA IF NOT EXISTS private_backups;
REVOKE ALL ON SCHEMA private_backups FROM PUBLIC, anon, authenticated;

-- Detener con error si ya existe el respaldo previo
DO $$
BEGIN
  IF to_regclass('private_backups.backup_courses_rating_students') IS NOT NULL THEN
    RAISE EXCEPTION 'Ya existe private_backups.backup_courses_rating_students. Operación detenida para no sobrescribirlo.';
  END IF;
END $$;

-- 1. Guardar respaldo privado de los valores actuales (solo id, title, students, rating)
CREATE TABLE private_backups.backup_courses_rating_students AS
SELECT id, title, students, rating
FROM public.courses;

ALTER TABLE private_backups.backup_courses_rating_students ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE private_backups.backup_courses_rating_students FROM PUBLIC, anon, authenticated;

-- 2. Poner únicamente students = 0 y rating = 0 en TODOS los cursos
UPDATE public.courses
SET
  students = 0,
  rating   = 0;

COMMIT;
