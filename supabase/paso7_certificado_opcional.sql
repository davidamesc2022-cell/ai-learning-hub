-- =====================================================================
-- PASO 7: CERTIFICADO OPCIONAL (S/ 10) CON CÓDIGO VERIFICABLE
-- - Solo el administrador puede habilitar el certificado al confirmar pago.
-- - Ningún alumno puede marcarse certificate_paid = true.
-- - Verificador público devuelve solo código, nombre, curso y fecha.
-- Ejecutar manualmente en el SQL Editor de Supabase.
-- =====================================================================

BEGIN;

-- 1. Columnas de certificado en enrolled_courses
ALTER TABLE public.enrolled_courses
  ADD COLUMN IF NOT EXISTS certificate_paid boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS certificate_code text UNIQUE,
  ADD COLUMN IF NOT EXISTS certificate_issued_at timestamp with time zone;

CREATE SEQUENCE IF NOT EXISTS public.certificados_correlativo_seq START 1;

-- 2. Ampliar protección del trigger (SIN SECURITY DEFINER) para blindar columnas de certificado
CREATE OR REPLACE FUNCTION public.protect_enrollment_immutable_columns()
RETURNS trigger AS $$
BEGIN
  IF auth.uid() IS NULL
     OR current_user IN ('postgres', 'supabase_admin')
     OR COALESCE(auth.jwt()->>'email', '') IN ('davidamesc2022@gmail.com') THEN
    RETURN NEW;
  END IF;

  IF NEW.user_id IS DISTINCT FROM OLD.user_id
     OR NEW.course_id IS DISTINCT FROM OLD.course_id
     OR NEW.enrolled_at IS DISTINCT FROM OLD.enrolled_at
     OR NEW.expires_at IS DISTINCT FROM OLD.expires_at
     OR NEW.certificate_paid IS DISTINCT FROM OLD.certificate_paid
     OR NEW.certificate_code IS DISTINCT FROM OLD.certificate_code
     OR NEW.certificate_issued_at IS DISTINCT FROM OLD.certificate_issued_at THEN
    RAISE EXCEPTION 'No tienes permiso para modificar datos protegidos de la matrícula o del certificado.';
  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- 3. RPC exclusiva para el administrador: habilitar certificado y generar código CERT-YYYY-00001
CREATE OR REPLACE FUNCTION public.habilitar_certificado(p_enrollment_id uuid)
RETURNS text
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_existing_code text;
  v_seq bigint;
  v_new_code text;
BEGIN
  IF COALESCE(auth.jwt()->>'email', '') NOT IN ('davidamesc2022@gmail.com') THEN
    RAISE EXCEPTION 'Solo el administrador puede habilitar certificados.';
  END IF;

  SELECT certificate_code INTO v_existing_code
  FROM public.enrolled_courses
  WHERE id = p_enrollment_id;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Matrícula no encontrada.';
  END IF;

  IF v_existing_code IS NOT NULL THEN
    UPDATE public.enrolled_courses
    SET certificate_paid = true,
        certificate_issued_at = COALESCE(certificate_issued_at, now())
    WHERE id = p_enrollment_id;
    RETURN v_existing_code;
  END IF;

  v_seq := nextval('public.certificados_correlativo_seq');
  v_new_code := 'CERT-' || to_char(now() AT TIME ZONE 'America/Lima', 'YYYY') || '-' || lpad(v_seq::text, 5, '0');

  UPDATE public.enrolled_courses
  SET
    certificate_paid = true,
    certificate_code = v_new_code,
    certificate_issued_at = now()
  WHERE id = p_enrollment_id;

  RETURN v_new_code;
END;
$$;

GRANT EXECUTE ON FUNCTION public.habilitar_certificado(uuid) TO authenticated;

-- 4. RPC pública de verificación (solo devuelve datos públicos del certificado, sin correos)
CREATE OR REPLACE FUNCTION public.verificar_certificado(p_codigo text)
RETURNS TABLE (
  codigo text,
  estudiante text,
  curso text,
  duracion text,
  fecha_emision timestamp with time zone
)
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT
    ec.certificate_code AS codigo,
    COALESCE(p.name, 'Estudiante') AS estudiante,
    c.title AS curso,
    COALESCE(c.duration, '') AS duracion,
    ec.certificate_issued_at AS fecha_emision
  FROM public.enrolled_courses ec
  JOIN public.profiles p ON p.id = ec.user_id
  JOIN public.courses c ON c.id = ec.course_id
  WHERE ec.certificate_paid = true
    AND UPPER(ec.certificate_code) = UPPER(TRIM(p_codigo))
  LIMIT 1;
$$;

GRANT EXECUTE ON FUNCTION public.verificar_certificado(text) TO anon, authenticated;

COMMIT;
