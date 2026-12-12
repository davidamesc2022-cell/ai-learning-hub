-- =====================================================================
-- PASO 1: Seguridad de Matrículas, Perfiles y Catálogo (RLS + Triggers)
-- IMPORTANTE: Revisar y ejecutar manualmente en el SQL Editor de Supabase
-- =====================================================================

BEGIN;

-- =====================================================================
-- 1. ENROLLED_COURSES: limpiar políticas antiguas y aplicar reglas estrictas
-- =====================================================================
ALTER TABLE public.enrolled_courses ENABLE ROW LEVEL SECURITY;

DO $$
DECLARE pol record;
BEGIN
  FOR pol IN
    SELECT policyname FROM pg_policies
    WHERE schemaname = 'public' AND tablename = 'enrolled_courses'
      AND cmd IN ('INSERT', 'UPDATE', 'DELETE', 'ALL')
  LOOP
    EXECUTE format('DROP POLICY IF EXISTS %I ON public.enrolled_courses;', pol.policyname);
  END LOOP;
END $$;

-- Solo el admin puede matricular en cursos de pago; el alumno solo en cursos gratuitos
CREATE POLICY "enrollments_insert_admin_or_free" ON public.enrolled_courses
FOR INSERT WITH CHECK (
  auth.jwt()->>'email' IN ('hablemos@davidamesc.com', 'davidamesc2022@gmail.com')
  OR (
    auth.uid() = user_id
    AND EXISTS (
      SELECT 1 FROM public.courses c
      WHERE c.id = course_id AND c.is_free = true
    )
  )
);

-- Alumno solo puede actualizar su propia fila (el trigger protege columnas clave); admin todo
CREATE POLICY "enrollments_update_own_or_admin" ON public.enrolled_courses
FOR UPDATE USING (
  auth.uid() = user_id
  OR auth.jwt()->>'email' IN ('hablemos@davidamesc.com', 'davidamesc2022@gmail.com')
)
WITH CHECK (
  auth.uid() = user_id
  OR auth.jwt()->>'email' IN ('hablemos@davidamesc.com', 'davidamesc2022@gmail.com')
);

-- Solo admin puede eliminar matrículas
CREATE POLICY "enrollments_delete_admin_only" ON public.enrolled_courses
FOR DELETE USING (
  auth.jwt()->>'email' IN ('hablemos@davidamesc.com', 'davidamesc2022@gmail.com')
);

-- Trigger (SECURITY INVOKER): impedir que un alumno cambie user_id, course_id o enrolled_at
CREATE OR REPLACE FUNCTION public.protect_enrollment_immutable_columns()
RETURNS trigger AS $$
BEGIN
  -- Permitir siempre al SQL Editor (postgres/supabase_admin o sin JWT) y a los admins
  IF auth.uid() IS NULL
     OR current_user IN ('postgres', 'supabase_admin')
     OR COALESCE(auth.jwt()->>'email', '') IN ('hablemos@davidamesc.com', 'davidamesc2022@gmail.com') THEN
    RETURN NEW;
  END IF;

  IF NEW.user_id IS DISTINCT FROM OLD.user_id
     OR NEW.course_id IS DISTINCT FROM OLD.course_id
     OR NEW.enrolled_at IS DISTINCT FROM OLD.enrolled_at THEN
    RAISE EXCEPTION 'No tienes permiso para modificar user_id, course_id ni enrolled_at.';
  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_protect_enrollment_immutable_columns ON public.enrolled_courses;
CREATE TRIGGER trg_protect_enrollment_immutable_columns
  BEFORE UPDATE ON public.enrolled_courses
  FOR EACH ROW
  EXECUTE FUNCTION public.protect_enrollment_immutable_columns();

-- =====================================================================
-- 2. PROFILES: impedir crear o editar perfil como pro/elite (sin bloquear SQL Editor)
-- =====================================================================
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- Trigger (SECURITY INVOKER): protege columnas sensibles ante INSERT/UPDATE de alumnos
CREATE OR REPLACE FUNCTION public.protect_profile_sensitive_columns()
RETURNS trigger AS $$
BEGIN
  -- Permitir siempre al SQL Editor / triggers internos (auth.uid() IS NULL) y a los admins
  IF auth.uid() IS NULL
     OR current_user IN ('postgres', 'supabase_admin')
     OR COALESCE(auth.jwt()->>'email', '') IN ('hablemos@davidamesc.com', 'davidamesc2022@gmail.com') THEN
    RETURN NEW;
  END IF;

  IF TG_OP = 'INSERT' THEN
    NEW.plan := 'free';
    NEW.points := 0;
    NEW.position := 999;
    NEW.email := COALESCE(auth.jwt()->>'email', NEW.email);
  ELSIF TG_OP = 'UPDATE' THEN
    NEW.plan := OLD.plan;
    NEW.email := OLD.email;
    NEW.points := OLD.points;
    NEW.position := OLD.position;
  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_protect_profile_sensitive_columns ON public.profiles;
CREATE TRIGGER trg_protect_profile_sensitive_columns
  BEFORE INSERT OR UPDATE ON public.profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.protect_profile_sensitive_columns();

-- =====================================================================
-- 3. COURSES, MODULES Y LESSONS: asegurar que ningún alumno pueda escribir
-- =====================================================================
ALTER TABLE public.courses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.modules ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.lessons ENABLE ROW LEVEL SECURITY;

DO $$
DECLARE pol record;
BEGIN
  FOR pol IN
    SELECT tablename, policyname FROM pg_policies
    WHERE schemaname = 'public'
      AND tablename IN ('courses', 'modules', 'lessons')
      AND cmd IN ('INSERT', 'UPDATE', 'DELETE', 'ALL')
  LOOP
    EXECUTE format('DROP POLICY IF EXISTS %I ON public.%I;', pol.policyname, pol.tablename);
  END LOOP;
END $$;

-- Solo administradores pueden crear/editar/eliminar cursos, módulos o lecciones vía API
CREATE POLICY "courses_admin_write" ON public.courses
FOR ALL USING (auth.jwt()->>'email' IN ('hablemos@davidamesc.com', 'davidamesc2022@gmail.com'))
WITH CHECK (auth.jwt()->>'email' IN ('hablemos@davidamesc.com', 'davidamesc2022@gmail.com'));

CREATE POLICY "modules_admin_write" ON public.modules
FOR ALL USING (auth.jwt()->>'email' IN ('hablemos@davidamesc.com', 'davidamesc2022@gmail.com'))
WITH CHECK (auth.jwt()->>'email' IN ('hablemos@davidamesc.com', 'davidamesc2022@gmail.com'));

CREATE POLICY "lessons_admin_write" ON public.lessons
FOR ALL USING (auth.jwt()->>'email' IN ('hablemos@davidamesc.com', 'davidamesc2022@gmail.com'))
WITH CHECK (auth.jwt()->>'email' IN ('hablemos@davidamesc.com', 'davidamesc2022@gmail.com'));

COMMIT;
