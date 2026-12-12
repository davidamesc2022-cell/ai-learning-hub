-- =====================================================================
-- NIVEL 2 · PASO 2: BUCKET PRIVADO Y POLÍTICAS RLS DE STORAGE
-- Los 7 .zip se almacenan en course-resources/claude-n2/ (bucket PRIVADO).
-- Solo alumnos inscritos en Nivel 2 o el administrador pueden descargarlos
-- mediante enlaces firmados que caducan automáticamente (60 segundos).
-- =====================================================================

BEGIN;

INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'course-resources',
  'course-resources',
  false,
  52428800, -- 50 MB máximo por archivo
  ARRAY[
    'application/zip',
    'application/x-zip-compressed',
    'application/pdf',
    'text/html',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
  ]
)
ON CONFLICT (id) DO UPDATE SET
  public = false,
  file_size_limit = EXCLUDED.file_size_limit,
  allowed_mime_types = EXCLUDED.allowed_mime_types;

DROP POLICY IF EXISTS "n2_resources_read_enrolled_or_admin" ON storage.objects;
DROP POLICY IF EXISTS "n2_resources_admin_manage" ON storage.objects;

-- Lectura / descarga SOLO para alumnos inscritos en Nivel 2 o administrador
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
    )
  )
);

-- Subida, actualización y eliminación solo para el administrador
CREATE POLICY "n2_resources_admin_manage" ON storage.objects
FOR ALL TO authenticated
USING (
  bucket_id = 'course-resources'
  AND auth.jwt()->>'email' IN ('davidamesc2022@gmail.com')
)
WITH CHECK (
  bucket_id = 'course-resources'
  AND auth.jwt()->>'email' IN ('davidamesc2022@gmail.com')
);

COMMIT;
