-- =====================================================================
-- NIVEL 1 · PASO 2: MODO BORRADOR (OCULTA CURSO, MÓDULOS, LECCIONES E
-- INSCRIPCIONES) + POLÍTICA PRIVADA PARA claude-n1 EN course-resources
-- No toca el Nivel 2 ni sus políticas de Storage.
-- =====================================================================

BEGIN;

-- 1. Agregar columna de publicación a courses (todos los cursos actuales siguen publicados = true)
ALTER TABLE public.courses
  ADD COLUMN IF NOT EXISTS is_published boolean NOT NULL DEFAULT true;

-- 2. Endurecer lectura de courses, modules y lessons para ocultar borradores al público y alumnos
DROP POLICY IF EXISTS "Courses are viewable by everyone." ON public.courses;
DROP POLICY IF EXISTS "courses_select_published_or_admin" ON public.courses;
CREATE POLICY "courses_select_published_or_admin" ON public.courses
FOR SELECT USING (
  is_published = true
  OR auth.jwt()->>'email' IN ('davidamesc2022@gmail.com')
);

DROP POLICY IF EXISTS "Modules are viewable by everyone." ON public.modules;
DROP POLICY IF EXISTS "modules_select_published_or_admin" ON public.modules;
CREATE POLICY "modules_select_published_or_admin" ON public.modules
FOR SELECT USING (
  auth.jwt()->>'email' IN ('davidamesc2022@gmail.com')
  OR EXISTS (
    SELECT 1 FROM public.courses c
    WHERE c.id = course_id AND c.is_published = true
  )
);

DROP POLICY IF EXISTS "Lessons viewable by everyone." ON public.lessons;
DROP POLICY IF EXISTS "lessons_select_published_or_admin" ON public.lessons;
CREATE POLICY "lessons_select_published_or_admin" ON public.lessons
FOR SELECT USING (
  auth.jwt()->>'email' IN ('davidamesc2022@gmail.com')
  OR EXISTS (
    SELECT 1
    FROM public.modules m
    JOIN public.courses c ON c.id = m.course_id
    WHERE m.id = module_id AND c.is_published = true
  )
);

-- 3. Impedir nuevas inscripciones en cursos en borrador (is_published = false)
DROP POLICY IF EXISTS "enrollments_insert_admin_or_free" ON public.enrolled_courses;
CREATE POLICY "enrollments_insert_admin_or_free" ON public.enrolled_courses
FOR INSERT WITH CHECK (
  EXISTS (
    SELECT 1 FROM public.courses c
    WHERE c.id = course_id
      AND c.is_published = true
      AND (
        auth.jwt()->>'email' IN ('davidamesc2022@gmail.com')
        OR (auth.uid() = user_id AND c.is_free = true)
      )
  )
);

-- 4. Storage privado para Nivel 1 (claude-n1/%): solo inscritos con acceso vigente (1 año) o admin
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
        AND (ec.enrolled_at + interval '1 year') > now()
    )
  )
);

COMMIT;
