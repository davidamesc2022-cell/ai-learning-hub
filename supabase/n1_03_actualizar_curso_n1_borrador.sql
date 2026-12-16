-- =====================================================================
-- NIVEL 1 · PASO 3: ACTUALIZACIÓN DEL CURSO EN MODO BORRADOR
-- Conserva el mismo curso (c0000000-0000-0000-0000-000000000006),
-- NO modifica el curso del Nivel 2 y deja el Nivel 1 en BORRADOR
-- (is_published = false).
-- Ejecutar SOLO después de confirmar n1_00, n1_01 y n1_02.
-- =====================================================================

BEGIN;

-- 1. Actualizar ficha del curso Nivel 1 y dejarlo en BORRADOR (is_published = false)
UPDATE public.courses
SET
  title = 'Claude AI: Sistema de Trabajo y Productividad (Nivel 1)',
  description = 'Conoce las herramientas de Claude y aprende cuál usar en cada necesidad de tu trabajo.',
  long_description = 'Son 12 módulos interactivos que avanzas a tu ritmo, con una clase de actualización de 2 horas al mes. Para empezar basta una cuenta gratuita de Claude; practicar Claude Code y las tareas programadas exige un plan de pago que no está incluido. No necesitas programar.',
  price = 50,
  is_free = false,
  is_published = false,
  rating = 0,
  students = 0,
  duration = '8 horas',
  lessons_count = 13,
  what_you_learn = ARRAY[
    'Pedir con claridad y ubicarte dentro de Claude.',
    'Dar continuidad a un trabajo y encargar un entregable.',
    'Usar tus fuentes, crear piezas utilizables y reconocer un método repetible.',
    'Saber cuándo un problema pide software, una tarea programada o un agente.',
    'Decidir qué recuerda Claude de ti.'
  ],
  requirements = ARRAY[
    'Cuenta gratuita de Claude y una computadora o celular con navegador.',
    'Practicar Claude Code y las tareas programadas exige un plan de pago, no incluido.',
    'Las Skills requieren tener activada la ejecución de código.'
  ],
  for_who = ARRAY[
    'Dueños de negocio, profesionales y docentes que empiezan con Claude.',
    'No hace falta saber programar.'
  ]
WHERE id = 'c0000000-0000-0000-0000-000000000006';

-- 2. Reemplazar módulos y lecciones antiguos del Nivel 1 (sin tocar el Nivel 2)
DELETE FROM public.lessons
WHERE module_id IN (
  SELECT id FROM public.modules
  WHERE course_id = 'c0000000-0000-0000-0000-000000000006'
);

DELETE FROM public.modules
WHERE course_id = 'c0000000-0000-0000-0000-000000000006';

-- 3. Insertar los 6 módulos exactos de Carga_del_curso_N1.md
INSERT INTO public.modules (id, course_id, title, order_index) VALUES
  ('d0000000-0000-0000-0006-000000000001', 'c0000000-0000-0000-0000-000000000006', 'Módulo 1 · Empieza aquí', 1),
  ('d0000000-0000-0000-0006-000000000002', 'c0000000-0000-0000-0000-000000000006', 'Módulo 2 · Base', 2),
  ('d0000000-0000-0000-0006-000000000003', 'c0000000-0000-0000-0000-000000000006', 'Módulo 3 · Organizar y delegar', 3),
  ('d0000000-0000-0000-0006-000000000004', 'c0000000-0000-0000-0000-000000000006', 'Módulo 4 · Conectar y crear', 4),
  ('d0000000-0000-0000-0006-000000000005', 'c0000000-0000-0000-0000-000000000006', 'Módulo 5 · Construir y automatizar', 5),
  ('d0000000-0000-0000-0006-000000000006', 'c0000000-0000-0000-0000-000000000006', 'Módulo 6 · Cierre', 6);

-- 4. Insertar las 13 lecciones exactas (Bienvenida + 1 a 12)
--    video_url = '' (pendientes de grabar)
--    is_free = false en TODAS las lecciones (ninguna gratis)
--    Nivel1_completo.zip en almacenamiento privado course-resources/claude-n1/Nivel1_completo.zip
INSERT INTO public.lessons (id, module_id, title, duration, is_free, video_url, description, resources, order_index) VALUES

  -- Módulo 1 · Empieza aquí
  (
    'e0000000-0000-0000-0006-000000000001',
    'd0000000-0000-0000-0006-000000000001',
    'Bienvenida',
    '',
    false,
    '',
    'Descarga el archivo del curso y descomprímelo. Abre la carpeta Domina_Claude_Nivel1 y haz doble clic en 00_Portada.html. No muevas los archivos de la carpeta, porque el botón Continuar dejaría de funcionar. Si tienes dudas, escribe en el área de preguntas: respondemos en un máximo de 2 días hábiles.',
    '[{"id":"zip-n1","name":"Nivel1_completo.zip","storagePath":"claude-n1/Nivel1_completo.zip","type":"zip"}]'::jsonb,
    1
  ),

  -- Módulo 2 · Base
  (
    'e0000000-0000-0000-0006-000000000002',
    'd0000000-0000-0000-0006-000000000002',
    '1. Comunicarte con Claude',
    '',
    false,
    '',
    'En este módulo aprenderás a pedir con claridad y elegir cuánta estructura necesita cada petición. Abre 01_Comunicarte.html en la carpeta del curso y completa sus cinco partes.',
    '[]'::jsonb,
    1
  ),
  (
    'e0000000-0000-0000-0006-000000000003',
    'd0000000-0000-0000-0006-000000000002',
    '2. Orientarte dentro de Claude',
    '',
    false,
    '',
    'En este módulo aprenderás a ubicarte en la interfaz y distinguir plan, modelo, herramienta, Skill y conector. Abre 02_Orientarte.html en la carpeta del curso y completa sus cinco partes.',
    '[]'::jsonb,
    2
  ),
  (
    'e0000000-0000-0000-0006-000000000004',
    'd0000000-0000-0000-0006-000000000002',
    '3. Chat',
    '',
    false,
    '',
    'En este módulo aprenderás a usar Chat con intención y corregir lo que Claude te entrega. Abre 03_Chat.html en la carpeta del curso y completa sus cinco partes.',
    '[]'::jsonb,
    3
  ),

  -- Módulo 3 · Organizar y delegar
  (
    'e0000000-0000-0000-0006-000000000005',
    'd0000000-0000-0000-0006-000000000003',
    '4. Proyectos',
    '',
    false,
    '',
    'En este módulo aprenderás a dar continuidad a un trabajo. Abre 04_Proyectos.html en la carpeta del curso y completa sus cinco partes.',
    '[]'::jsonb,
    1
  ),
  (
    'e0000000-0000-0000-0006-000000000006',
    'd0000000-0000-0000-0006-000000000003',
    '5. Delegar una tarea completa',
    '',
    false,
    '',
    'En este módulo aprenderás a encargar una tarea con un entregable. Abre 05_Delegar_una_tarea.html en la carpeta del curso y completa sus cinco partes.',
    '[]'::jsonb,
    2
  ),

  -- Módulo 4 · Conectar y crear
  (
    'e0000000-0000-0000-0006-000000000007',
    'd0000000-0000-0000-0006-000000000004',
    '6. Conectores',
    '',
    false,
    '',
    'En este módulo aprenderás a usar tus fuentes y saber qué permiso estás dando. Abre 06_Conectores.html en la carpeta del curso y completa sus cinco partes.',
    '[]'::jsonb,
    1
  ),
  (
    'e0000000-0000-0000-0006-000000000008',
    'd0000000-0000-0000-0006-000000000004',
    '7. Artefactos',
    '',
    false,
    '',
    'En este módulo aprenderás a crear piezas que otra persona puede usar. Abre 07_Artefactos.html en la carpeta del curso y completa sus cinco partes.',
    '[]'::jsonb,
    2
  ),
  (
    'e0000000-0000-0000-0006-000000000009',
    'd0000000-0000-0000-0006-000000000004',
    '8. Skills',
    '',
    false,
    '',
    'En este módulo aprenderás a reconocer cuándo un método merece repetirse como Skill. Abre 08_Skills.html en la carpeta del curso y completa sus cinco partes.',
    '[]'::jsonb,
    3
  ),

  -- Módulo 5 · Construir y automatizar
  (
    'e0000000-0000-0000-0006-000000000010',
    'd0000000-0000-0000-0006-000000000005',
    '9. Claude Code',
    '',
    false,
    '',
    'En este módulo aprenderás a saber cuándo un problema ya pide software. Abre 09_Claude_Code.html en la carpeta del curso y completa sus cinco partes.',
    '[]'::jsonb,
    1
  ),
  (
    'e0000000-0000-0000-0006-000000000011',
    'd0000000-0000-0000-0006-000000000005',
    '10. Automatización',
    '',
    false,
    '',
    'En este módulo aprenderás a saber qué conviene programar y qué no. Abre 10_Automatizacion.html en la carpeta del curso y completa sus cinco partes.',
    '[]'::jsonb,
    2
  ),
  (
    'e0000000-0000-0000-0006-000000000012',
    'd0000000-0000-0000-0006-000000000005',
    '11. De asistente a agente',
    '',
    false,
    '',
    'En este módulo aprenderás a distinguir asistente, agente y automatización. Abre 11_De_asistente_a_agente.html en la carpeta del curso y completa sus cinco partes.',
    '[]'::jsonb,
    3
  ),

  -- Módulo 6 · Cierre
  (
    'e0000000-0000-0000-0006-000000000013',
    'd0000000-0000-0000-0006-000000000006',
    '12. Memoria',
    '',
    false,
    '',
    'En este módulo aprenderás a decidir qué recuerda Claude de ti. Abre 12_Memoria.html en la carpeta del curso y completa sus cinco partes.',
    '[]'::jsonb,
    1
  );

COMMIT;
