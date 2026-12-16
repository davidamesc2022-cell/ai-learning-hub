-- =====================================================================
-- PASO 5 (LEGAL): LIBRO DE RECLAMACIONES + VENCIMIENTO AUTOMÁTICO 1 AÑO
-- Titular: Grupo Empresarial Marena S.A.C. (RUC 20613668480)
-- Nombre comercial: Academia David Ames
-- Ejecutar manualmente en el SQL Editor de Supabase.
-- =====================================================================

BEGIN;

-- =====================================================================
-- 1. LIBRO DE RECLAMACIONES VIRTUAL (INDECOPI)
-- =====================================================================
CREATE SEQUENCE IF NOT EXISTS public.reclamaciones_correlativo_seq START 1;

CREATE TABLE IF NOT EXISTS public.reclamaciones (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  codigo text NOT NULL UNIQUE,
  created_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL,
  unidad_negocio text NOT NULL DEFAULT 'Academia David Ames',
  consumidor_nombre text NOT NULL,
  documento_tipo text NOT NULL,
  documento_numero text NOT NULL,
  domicilio text NOT NULL,
  telefono text NOT NULL,
  correo text NOT NULL,
  es_menor boolean NOT NULL DEFAULT false,
  apoderado text,
  tipo_bien text NOT NULL DEFAULT 'SERVICIO',
  servicio text NOT NULL,
  monto numeric,
  tipo_reclamo text NOT NULL CHECK (tipo_reclamo IN ('RECLAMO', 'QUEJA')),
  detalle text NOT NULL,
  pedido text NOT NULL,
  estado text NOT NULL DEFAULT 'PENDIENTE' CHECK (estado IN ('PENDIENTE', 'EN_PROCESO', 'ATENDIDO')),
  respuesta_admin text,
  respondido_at timestamp with time zone
);

ALTER TABLE public.reclamaciones ENABLE ROW LEVEL SECURITY;

-- Solo el administrador puede leer, actualizar o borrar reclamaciones
DROP POLICY IF EXISTS "reclamaciones_admin_all" ON public.reclamaciones;
CREATE POLICY "reclamaciones_admin_all" ON public.reclamaciones
FOR ALL TO authenticated
USING (auth.jwt()->>'email' IN ('davidamesc2022@gmail.com'))
WITH CHECK (auth.jwt()->>'email' IN ('davidamesc2022@gmail.com'));

-- Función segura para que cualquier consumidor registre su reclamo y reciba SOLO su código correlativo
CREATE OR REPLACE FUNCTION public.registrar_reclamacion(
  p_consumidor_nombre text,
  p_documento_tipo text,
  p_documento_numero text,
  p_domicilio text,
  p_telefono text,
  p_correo text,
  p_es_menor boolean,
  p_apoderado text,
  p_tipo_bien text,
  p_servicio text,
  p_monto numeric,
  p_tipo_reclamo text,
  p_detalle text,
  p_pedido text
)
RETURNS text
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_seq bigint;
  v_codigo text;
BEGIN
  v_seq := nextval('public.reclamaciones_correlativo_seq');
  v_codigo := 'LR-' || to_char(now() AT TIME ZONE 'America/Lima', 'YYYY') || '-' || lpad(v_seq::text, 5, '0');

  INSERT INTO public.reclamaciones (
    codigo,
    consumidor_nombre,
    documento_tipo,
    documento_numero,
    domicilio,
    telefono,
    correo,
    es_menor,
    apoderado,
    tipo_bien,
    servicio,
    monto,
    tipo_reclamo,
    detalle,
    pedido
  ) VALUES (
    v_codigo,
    p_consumidor_nombre,
    p_documento_tipo,
    p_documento_numero,
    p_domicilio,
    p_telefono,
    p_correo,
    COALESCE(p_es_menor, false),
    p_apoderado,
    COALESCE(p_tipo_bien, 'SERVICIO'),
    p_servicio,
    p_monto,
    p_tipo_reclamo,
    p_detalle,
    p_pedido
  );

  RETURN v_codigo;
END;
$$;

GRANT EXECUTE ON FUNCTION public.registrar_reclamacion(
  text, text, text, text, text, text, boolean, text, text, text, numeric, text, text, text
) TO anon, authenticated;

-- =====================================================================
-- 2. VENCIMIENTO AUTOMÁTICO A 1 AÑO EN MATRÍCULAS (enrolled_courses)
-- =====================================================================
ALTER TABLE public.enrolled_courses
  ADD COLUMN IF NOT EXISTS expires_at timestamp with time zone;

-- Rellenar vencimiento (1 año desde enrolled_at) para matrículas existentes
UPDATE public.enrolled_courses
SET expires_at = enrolled_at + interval '1 year'
WHERE expires_at IS NULL;

-- Valor por defecto: 1 año desde la matrícula
ALTER TABLE public.enrolled_courses
  ALTER COLUMN expires_at SET DEFAULT (timezone('utc'::text, now()) + interval '1 year');

-- Proteger también expires_at en el trigger de columnas inmutables (sin SECURITY DEFINER)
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
     OR NEW.expires_at IS DISTINCT FROM OLD.expires_at THEN
    RAISE EXCEPTION 'No tienes permiso para modificar user_id, course_id, enrolled_at ni expires_at.';
  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- =====================================================================
-- 3. VENCIMIENTO AUTOMÁTICO A 1 AÑO EN DESCARGAS PRIVADAS (NIVEL 1 Y NIVEL 2)
-- =====================================================================
DROP POLICY IF EXISTS "n1_resources_read_enrolled_active_or_admin" ON storage.objects;
CREATE POLICY "n1_resources_read_enrolled_active_or_admin" ON storage.objects
FOR SELECT TO authenticated
USING (
  bucket_id = 'course-resources'
  AND name LIKE 'claude-n1/%'
  AND (
    auth.jwt()->>'email' IN ('davidamesc2022@gmail.com')
    OR EXISTS (
      SELECT 1 FROM public.enrolled_courses ec
      WHERE ec.user_id = auth.uid()
        AND ec.course_id = 'c0000000-0000-0000-0000-000000000006'
        AND COALESCE(ec.expires_at, ec.enrolled_at + interval '1 year') > now()
    )
  )
);

DROP POLICY IF EXISTS "n2_resources_read_enrolled_or_admin" ON storage.objects;
CREATE POLICY "n2_resources_read_enrolled_or_admin" ON storage.objects
FOR SELECT TO authenticated
USING (
  bucket_id = 'course-resources'
  AND name LIKE 'claude-n2/%'
  AND (
    auth.jwt()->>'email' IN ('davidamesc2022@gmail.com')
    OR EXISTS (
      SELECT 1 FROM public.enrolled_courses ec
      WHERE ec.user_id = auth.uid()
        AND ec.course_id = 'c0000000-0000-0000-0000-000000000007'
        AND COALESCE(ec.expires_at, ec.enrolled_at + interval '1 year') > now()
    )
  )
);

COMMIT;
