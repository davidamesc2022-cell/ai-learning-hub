-- =====================================================================
-- NIVEL 2 · PASO 3: ACTUALIZACIÓN COMPLETA DEL CURSO (31 CASOS PRÁCTICOS)
-- Conserva exactamente el mismo curso (c0000000-0000-0000-0000-000000000007),
-- su URL y todas sus matrículas en public.enrolled_courses.
-- Ejecutar DESPUÉS de n2_01_respaldo.sql y n2_02_storage_privado.sql.
-- =====================================================================

BEGIN;

-- 1. Actualizar ficha del curso existente (sin crear uno nuevo)
UPDATE public.courses
SET
  title = 'Claude Laboratorio: 31 Casos Prácticos de Negocio',
  description = 'Aprende a usar Claude en el trabajo real de un negocio, con 31 casos prácticos en los que tú revisas y decides.',
  long_description = 'Practicas con datos simulados y compruebas cada cifra. Las clases son en vivo y quedan grabadas, con una clase de actualización de 2 horas al mes. Se recomienda una cuenta Claude Pro, que no está incluida en el precio. No necesitas programar.',
  price = 147,
  is_free = false,
  duration = '16 horas',
  lessons_count = 32,
  what_you_learn = ARRAY[
    'Decidir qué datos no compartir y qué herramienta usar.',
    'Consultar documentos con citas y revisar un contrato.',
    'Crear tableros y auditarlos contra el archivo.',
    'Convertir tareas repetidas en habilidades y revisarlas.',
    'Trabajar con Excel, presentaciones, documentos y correo.',
    'Cerrar un mes completo y decidir qué conviene automatizar.'
  ]
WHERE id = 'c0000000-0000-0000-0000-000000000007';

-- 2. Reemplazar módulos y lecciones antiguos del Nivel 2 (las matrículas quedan intactas)
DELETE FROM public.lessons
WHERE module_id IN (
  SELECT id FROM public.modules
  WHERE course_id = 'c0000000-0000-0000-0000-000000000007'
);

DELETE FROM public.modules
WHERE course_id = 'c0000000-0000-0000-0000-000000000007';

-- 3. Insertar los 8 módulos exactos de Carga_del_curso_N2.md
INSERT INTO public.modules (id, course_id, title, order_index) VALUES
  ('d0000000-0000-0000-0007-000000000001', 'c0000000-0000-0000-0000-000000000007', 'Módulo 1 · Empieza aquí', 1),
  ('d0000000-0000-0000-0007-000000000002', 'c0000000-0000-0000-0000-000000000007', 'Módulo 2 · Bloque 0 · Arranque rápido', 2),
  ('d0000000-0000-0000-0007-000000000003', 'c0000000-0000-0000-0000-000000000007', 'Módulo 3 · Bloque 1 · Proyectos en acción', 3),
  ('d0000000-0000-0000-0007-000000000004', 'c0000000-0000-0000-0000-000000000007', 'Módulo 4 · Bloque 2 · Auditoría y validación', 4),
  ('d0000000-0000-0000-0007-000000000005', 'c0000000-0000-0000-0000-000000000007', 'Módulo 5 · Bloque 3 · Habilidades a la medida', 5),
  ('d0000000-0000-0000-0007-000000000006', 'c0000000-0000-0000-0000-000000000007', 'Módulo 6 · Bloque 4 · Conectores conectados', 6),
  ('d0000000-0000-0000-0007-000000000007', 'c0000000-0000-0000-0000-000000000007', 'Módulo 7 · Bloque 5 · Integración total', 7),
  ('d0000000-0000-0000-0007-000000000008', 'c0000000-0000-0000-0000-000000000007', 'Módulo 8 · Clases de actualización', 8);

-- 4. Insertar las 32 lecciones exactas (1 Bienvenida + 31 Casos Prácticos)
--    video_url = '' (pendientes de grabar)
--    SOLO la lección 0.1 tiene is_free = true
--    Todos los .zip apuntan a storagePath privado en course-resources/claude-n2/
INSERT INTO public.lessons (id, module_id, title, duration, is_free, video_url, description, resources, order_index) VALUES

  -- Módulo 1 · Empieza aquí
  (
    'e0000000-0000-0000-0007-000000000001',
    'd0000000-0000-0000-0007-000000000001',
    'Bienvenida al laboratorio',
    '',
    false,
    '',
    'Descarga el kit de inicio. Ahí tienes las instrucciones, los prompts, la lista de verificación y las plantillas.',
    '[{"id":"zip-m1","name":"00_Empieza_aqui.zip","storagePath":"claude-n2/00_Empieza_aqui.zip","type":"zip"}]'::jsonb,
    1
  ),

  -- Módulo 2 · Bloque 0 · Arranque rápido
  (
    'e0000000-0000-0000-0007-000000000002',
    'd0000000-0000-0000-0007-000000000002',
    '0.1 Qué no debes compartir (GRATIS, muestra)',
    '',
    true,
    '',
    'En este caso aprenderás a decidir qué datos nunca debes compartir con Claude. Abre Prompts_Nivel2.html, busca el caso 0.1 y sigue los pasos. Al terminar, revisa tu resultado en la Lista de verificación. Si tienes dudas, escribe en el área de preguntas: respondemos en un máximo de 2 días hábiles.',
    '[{"id":"zip-b0","name":"Bloque_0_Arranque_rapido.zip","storagePath":"claude-n2/Bloque_0_Arranque_rapido.zip","type":"zip"}]'::jsonb,
    1
  ),
  (
    'e0000000-0000-0000-0007-000000000003',
    'd0000000-0000-0000-0007-000000000002',
    '0.2 Qué herramienta usar para cada tarea',
    '',
    false,
    '',
    'En este caso aprenderás a elegir la herramienta de Claude adecuada para cada tarea. Abre Prompts_Nivel2.html, busca el caso 0.2 y sigue los pasos. Al terminar, revisa tu resultado en la Lista de verificación. Si tienes dudas, escribe en el área de preguntas: respondemos en un máximo de 2 días hábiles.',
    '[{"id":"zip-b0","name":"Bloque_0_Arranque_rapido.zip","storagePath":"claude-n2/Bloque_0_Arranque_rapido.zip","type":"zip"}]'::jsonb,
    2
  ),
  (
    'e0000000-0000-0000-0007-000000000004',
    'd0000000-0000-0000-0007-000000000002',
    '0.3 Conocer tus datos antes de analizarlos',
    '',
    false,
    '',
    'En este caso aprenderás a conocer un archivo antes de analizarlo. Abre Prompts_Nivel2.html, busca el caso 0.3 y sigue los pasos. Al terminar, revisa tu resultado en la Lista de verificación. Si tienes dudas, escribe en el área de preguntas: respondemos en un máximo de 2 días hábiles.',
    '[{"id":"zip-b0","name":"Bloque_0_Arranque_rapido.zip","storagePath":"claude-n2/Bloque_0_Arranque_rapido.zip","type":"zip"}]'::jsonb,
    3
  ),

  -- Módulo 3 · Bloque 1 · Proyectos en acción
  (
    'e0000000-0000-0000-0007-000000000005',
    'd0000000-0000-0000-0007-000000000003',
    '1.1 Preguntar a tus documentos',
    '',
    false,
    '',
    'En este caso aprenderás a preguntar a tus documentos y exigir la cita. Abre Prompts_Nivel2.html, busca el caso 1.1 y sigue los pasos. Al terminar, revisa tu resultado en la Lista de verificación. Si tienes dudas, escribe en el área de preguntas: respondemos en un máximo de 2 días hábiles.',
    '[{"id":"zip-b1","name":"Bloque_1_Proyectos.zip","storagePath":"claude-n2/Bloque_1_Proyectos.zip","type":"zip"}]'::jsonb,
    1
  ),
  (
    'e0000000-0000-0000-0007-000000000006',
    'd0000000-0000-0000-0007-000000000003',
    '1.2 Instrucciones que cambian la respuesta',
    '',
    false,
    '',
    'En este caso aprenderás a escribir instrucciones que cambian la calidad de la respuesta. Abre Prompts_Nivel2.html, busca el caso 1.2 y sigue los pasos. Al terminar, revisa tu resultado en la Lista de verificación. Si tienes dudas, escribe en el área de preguntas: respondemos en un máximo de 2 días hábiles.',
    '[{"id":"zip-b1","name":"Bloque_1_Proyectos.zip","storagePath":"claude-n2/Bloque_1_Proyectos.zip","type":"zip"}]'::jsonb,
    2
  ),
  (
    'e0000000-0000-0000-0007-000000000007',
    'd0000000-0000-0000-0007-000000000003',
    '1.3 Revisar un contrato (NDA)',
    '',
    false,
    '',
    'En este caso aprenderás a revisar un contrato y preparar observaciones para tu abogado. Abre Prompts_Nivel2.html, busca el caso 1.3 y sigue los pasos. Al terminar, revisa tu resultado en la Lista de verificación. Si tienes dudas, escribe en el área de preguntas: respondemos en un máximo de 2 días hábiles.',
    '[{"id":"zip-b1","name":"Bloque_1_Proyectos.zip","storagePath":"claude-n2/Bloque_1_Proyectos.zip","type":"zip"}]'::jsonb,
    3
  ),
  (
    'e0000000-0000-0000-0007-000000000008',
    'd0000000-0000-0000-0007-000000000003',
    '1.4 Organigrama y descriptores de puesto',
    '',
    false,
    '',
    'En este caso aprenderás a crear descriptores de puesto y detectar errores del organigrama. Abre Prompts_Nivel2.html, busca el caso 1.4 y sigue los pasos. Al terminar, revisa tu resultado en la Lista de verificación. Si tienes dudas, escribe en el área de preguntas: respondemos en un máximo de 2 días hábiles.',
    '[{"id":"zip-b1","name":"Bloque_1_Proyectos.zip","storagePath":"claude-n2/Bloque_1_Proyectos.zip","type":"zip"}]'::jsonb,
    4
  ),
  (
    'e0000000-0000-0000-0007-000000000009',
    'd0000000-0000-0000-0007-000000000003',
    '1.5 Reclamo por un cobro duplicado',
    '',
    false,
    '',
    'En este caso aprenderás a preparar un reclamo con cifras verificadas. Abre Prompts_Nivel2.html, busca el caso 1.5 y sigue los pasos. Al terminar, revisa tu resultado en la Lista de verificación. Si tienes dudas, escribe en el área de preguntas: respondemos en un máximo de 2 días hábiles.',
    '[{"id":"zip-b1","name":"Bloque_1_Proyectos.zip","storagePath":"claude-n2/Bloque_1_Proyectos.zip","type":"zip"}]'::jsonb,
    5
  ),
  (
    'e0000000-0000-0000-0007-000000000010',
    'd0000000-0000-0000-0007-000000000003',
    '1.6 Plan de lanzamiento de un programa',
    '',
    false,
    '',
    'En este caso aprenderás a armar el plan de lanzamiento de un programa. Abre Prompts_Nivel2.html, busca el caso 1.6 y sigue los pasos. Al terminar, revisa tu resultado en la Lista de verificación. Si tienes dudas, escribe en el área de preguntas: respondemos en un máximo de 2 días hábiles.',
    '[{"id":"zip-b1","name":"Bloque_1_Proyectos.zip","storagePath":"claude-n2/Bloque_1_Proyectos.zip","type":"zip"}]'::jsonb,
    6
  ),

  -- Módulo 4 · Bloque 2 · Auditoría y validación
  (
    'e0000000-0000-0000-0007-000000000011',
    'd0000000-0000-0000-0007-000000000004',
    '2.1 Tablero de la Academia',
    '',
    false,
    '',
    'En este caso aprenderás a construir un tablero a partir de un Excel. Abre Prompts_Nivel2.html, busca el caso 2.1 y sigue los pasos. Al terminar, revisa tu resultado en la Lista de verificación. Si tienes dudas, escribe en el área de preguntas: respondemos en un máximo de 2 días hábiles.',
    '[{"id":"zip-b2","name":"Bloque_2_Auditoria.zip","storagePath":"claude-n2/Bloque_2_Auditoria.zip","type":"zip"}]'::jsonb,
    1
  ),
  (
    'e0000000-0000-0000-0007-000000000012',
    'd0000000-0000-0000-0007-000000000004',
    '2.2 Auditar el tablero',
    '',
    false,
    '',
    'En este caso aprenderás a auditar un tablero contra el archivo original. Abre Prompts_Nivel2.html, busca el caso 2.2 y sigue los pasos. Al terminar, revisa tu resultado en la Lista de verificación. Si tienes dudas, escribe en el área de preguntas: respondemos en un máximo de 2 días hábiles.',
    '[{"id":"zip-b2","name":"Bloque_2_Auditoria.zip","storagePath":"claude-n2/Bloque_2_Auditoria.zip","type":"zip"}]'::jsonb,
    2
  ),
  (
    'e0000000-0000-0000-0007-000000000013',
    'd0000000-0000-0000-0007-000000000004',
    '2.3 Recompra, abandono y concentración por medio de pago',
    '',
    false,
    '',
    'En este caso aprenderás a definir un término de negocio antes de calcularlo. Abre Prompts_Nivel2.html, busca el caso 2.3 y sigue los pasos. Al terminar, revisa tu resultado en la Lista de verificación. Si tienes dudas, escribe en el área de preguntas: respondemos en un máximo de 2 días hábiles.',
    '[{"id":"zip-b2","name":"Bloque_2_Auditoria.zip","storagePath":"claude-n2/Bloque_2_Auditoria.zip","type":"zip"}]'::jsonb,
    3
  ),
  (
    'e0000000-0000-0000-0007-000000000014',
    'd0000000-0000-0000-0007-000000000004',
    '2.4 Tablero desde una captura de referencia',
    '',
    false,
    '',
    'En este caso aprenderás a replicar un tablero de referencia sin copiar sus cifras. Abre Prompts_Nivel2.html, busca el caso 2.4 y sigue los pasos. Al terminar, revisa tu resultado en la Lista de verificación. Si tienes dudas, escribe en el área de preguntas: respondemos en un máximo de 2 días hábiles.',
    '[{"id":"zip-b2","name":"Bloque_2_Auditoria.zip","storagePath":"claude-n2/Bloque_2_Auditoria.zip","type":"zip"}]'::jsonb,
    4
  ),
  (
    'e0000000-0000-0000-0007-000000000015',
    'd0000000-0000-0000-0007-000000000004',
    '2.5 Un dato, cuatro entregables',
    '',
    false,
    '',
    'En este caso aprenderás a producir cuatro entregables con las mismas cifras. Abre Prompts_Nivel2.html, busca el caso 2.5 y sigue los pasos. Al terminar, revisa tu resultado en la Lista de verificación. Si tienes dudas, escribe en el área de preguntas: respondemos en un máximo de 2 días hábiles.',
    '[{"id":"zip-b2","name":"Bloque_2_Auditoria.zip","storagePath":"claude-n2/Bloque_2_Auditoria.zip","type":"zip"}]'::jsonb,
    5
  ),
  (
    'e0000000-0000-0000-0007-000000000016',
    'd0000000-0000-0000-0007-000000000004',
    '2.6 Publicar y compartir con cuidado',
    '',
    false,
    '',
    'En este caso aprenderás a compartir un tablero sin exponer datos personales. Abre Prompts_Nivel2.html, busca el caso 2.6 y sigue los pasos. Al terminar, revisa tu resultado en la Lista de verificación. Si tienes dudas, escribe en el área de preguntas: respondemos en un máximo de 2 días hábiles.',
    '[{"id":"zip-b2","name":"Bloque_2_Auditoria.zip","storagePath":"claude-n2/Bloque_2_Auditoria.zip","type":"zip"}]'::jsonb,
    6
  ),
  (
    'e0000000-0000-0000-0007-000000000017',
    'd0000000-0000-0000-0007-000000000004',
    '2.7 El mismo método con otros datos',
    '',
    false,
    '',
    'En este caso aprenderás a aplicar el mismo método a datos distintos. Abre Prompts_Nivel2.html, busca el caso 2.7 y sigue los pasos. Al terminar, revisa tu resultado en la Lista de verificación. Si tienes dudas, escribe en el área de preguntas: respondemos en un máximo de 2 días hábiles.',
    '[{"id":"zip-b2","name":"Bloque_2_Auditoria.zip","storagePath":"claude-n2/Bloque_2_Auditoria.zip","type":"zip"}]'::jsonb,
    7
  ),

  -- Módulo 5 · Bloque 3 · Habilidades a la medida
  (
    'e0000000-0000-0000-0007-000000000018',
    'd0000000-0000-0000-0007-000000000005',
    '3.1 De «hazlo una vez» a habilidad',
    '',
    false,
    '',
    'En este caso aprenderás a convertir un proceso repetido en una habilidad. Abre Prompts_Nivel2.html, busca el caso 3.1 y sigue los pasos. Al terminar, revisa tu resultado en la Lista de verificación. Si tienes dudas, escribe en el área de preguntas: respondemos en un máximo de 2 días hábiles.',
    '[{"id":"zip-b3","name":"Bloque_3_Habilidades.zip","storagePath":"claude-n2/Bloque_3_Habilidades.zip","type":"zip"}]'::jsonb,
    1
  ),
  (
    'e0000000-0000-0000-0007-000000000019',
    'd0000000-0000-0000-0007-000000000005',
    '3.2 Habilidad de minuta',
    '',
    false,
    '',
    'En este caso aprenderás a generar minutas que marcan lo ambiguo. Abre Prompts_Nivel2.html, busca el caso 3.2 y sigue los pasos. Al terminar, revisa tu resultado en la Lista de verificación. Si tienes dudas, escribe en el área de preguntas: respondemos en un máximo de 2 días hábiles.',
    '[{"id":"zip-b3","name":"Bloque_3_Habilidades.zip","storagePath":"claude-n2/Bloque_3_Habilidades.zip","type":"zip"}]'::jsonb,
    2
  ),
  (
    'e0000000-0000-0000-0007-000000000020',
    'd0000000-0000-0000-0007-000000000005',
    '3.3 Habilidad de cotización con IGV',
    '',
    false,
    '',
    'En este caso aprenderás a cotizar con IGV y verificar el cálculo. Abre Prompts_Nivel2.html, busca el caso 3.3 y sigue los pasos. Al terminar, revisa tu resultado en la Lista de verificación. Si tienes dudas, escribe en el área de preguntas: respondemos en un máximo de 2 días hábiles.',
    '[{"id":"zip-b3","name":"Bloque_3_Habilidades.zip","storagePath":"claude-n2/Bloque_3_Habilidades.zip","type":"zip"}]'::jsonb,
    3
  ),
  (
    'e0000000-0000-0000-0007-000000000021',
    'd0000000-0000-0000-0007-000000000005',
    '3.4 Habilidad de descriptores: consistencia',
    '',
    false,
    '',
    'En este caso aprenderás a probar que una habilidad responde siempre igual. Abre Prompts_Nivel2.html, busca el caso 3.4 y sigue los pasos. Al terminar, revisa tu resultado en la Lista de verificación. Si tienes dudas, escribe en el área de preguntas: respondemos en un máximo de 2 días hábiles.',
    '[{"id":"zip-b3","name":"Bloque_3_Habilidades.zip","storagePath":"claude-n2/Bloque_3_Habilidades.zip","type":"zip"}]'::jsonb,
    4
  ),
  (
    'e0000000-0000-0000-0007-000000000022',
    'd0000000-0000-0000-0007-000000000005',
    '3.5 Habilidad de seguimiento de cuotas',
    '',
    false,
    '',
    'En este caso aprenderás a priorizar cuotas vencidas y preparar mensajes. Abre Prompts_Nivel2.html, busca el caso 3.5 y sigue los pasos. Al terminar, revisa tu resultado en la Lista de verificación. Si tienes dudas, escribe en el área de preguntas: respondemos en un máximo de 2 días hábiles.',
    '[{"id":"zip-b3","name":"Bloque_3_Habilidades.zip","storagePath":"claude-n2/Bloque_3_Habilidades.zip","type":"zip"}]'::jsonb,
    5
  ),
  (
    'e0000000-0000-0000-0007-000000000023',
    'd0000000-0000-0000-0007-000000000005',
    '3.6 Habilidad con tu estilo de escritura',
    '',
    false,
    '',
    'En este caso aprenderás a enseñar a Claude tu forma de escribir. Abre Prompts_Nivel2.html, busca el caso 3.6 y sigue los pasos. Al terminar, revisa tu resultado en la Lista de verificación. Si tienes dudas, escribe en el área de preguntas: respondemos en un máximo de 2 días hábiles.',
    '[{"id":"zip-b3","name":"Bloque_3_Habilidades.zip","storagePath":"claude-n2/Bloque_3_Habilidades.zip","type":"zip"}]'::jsonb,
    6
  ),
  (
    'e0000000-0000-0000-0007-000000000024',
    'd0000000-0000-0000-0007-000000000005',
    '3.7 Control de calidad de una habilidad',
    '',
    false,
    '',
    'En este caso aprenderás a revisar una habilidad antes de usarla. Abre Prompts_Nivel2.html, busca el caso 3.7 y sigue los pasos. Al terminar, revisa tu resultado en la Lista de verificación. Si tienes dudas, escribe en el área de preguntas: respondemos en un máximo de 2 días hábiles.',
    '[{"id":"zip-b3","name":"Bloque_3_Habilidades.zip","storagePath":"claude-n2/Bloque_3_Habilidades.zip","type":"zip"}]'::jsonb,
    7
  ),

  -- Módulo 6 · Bloque 4 · Conectores conectados
  (
    'e0000000-0000-0000-0007-000000000025',
    'd0000000-0000-0000-0007-000000000006',
    '4.1 Margen y tabla cruzada en Excel',
    '',
    false,
    '',
    'En este caso aprenderás a calcular márgenes en Excel con fórmulas. Abre Prompts_Nivel2.html, busca el caso 4.1 y sigue los pasos. Al terminar, revisa tu resultado en la Lista de verificación. Si tienes dudas, escribe en el área de preguntas: respondemos en un máximo de 2 días hábiles.',
    '[{"id":"zip-b4","name":"Bloque_4_Conectores.zip","storagePath":"claude-n2/Bloque_4_Conectores.zip","type":"zip"}]'::jsonb,
    1
  ),
  (
    'e0000000-0000-0000-0007-000000000026',
    'd0000000-0000-0000-0007-000000000006',
    '4.2 Flujo de caja proyectado',
    '',
    false,
    '',
    'En este caso aprenderás a proyectar un flujo de caja con supuestos claros. Abre Prompts_Nivel2.html, busca el caso 4.2 y sigue los pasos. Al terminar, revisa tu resultado en la Lista de verificación. Si tienes dudas, escribe en el área de preguntas: respondemos en un máximo de 2 días hábiles.',
    '[{"id":"zip-b4","name":"Bloque_4_Conectores.zip","storagePath":"claude-n2/Bloque_4_Conectores.zip","type":"zip"}]'::jsonb,
    2
  ),
  (
    'e0000000-0000-0000-0007-000000000027',
    'd0000000-0000-0000-0007-000000000006',
    '4.3 Presentación ejecutiva de 6 láminas',
    '',
    false,
    '',
    'En este caso aprenderás a crear una presentación con cifras verificadas. Abre Prompts_Nivel2.html, busca el caso 4.3 y sigue los pasos. Al terminar, revisa tu resultado en la Lista de verificación. Si tienes dudas, escribe en el área de preguntas: respondemos en un máximo de 2 días hábiles.',
    '[{"id":"zip-b4","name":"Bloque_4_Conectores.zip","storagePath":"claude-n2/Bloque_4_Conectores.zip","type":"zip"}]'::jsonb,
    3
  ),
  (
    'e0000000-0000-0000-0007-000000000028',
    'd0000000-0000-0000-0007-000000000006',
    '4.4 Ubicar, citar y resumir documentos',
    '',
    false,
    '',
    'En este caso aprenderás a encontrar y citar datos en tus documentos. Abre Prompts_Nivel2.html, busca el caso 4.4 y sigue los pasos. Al terminar, revisa tu resultado en la Lista de verificación. Si tienes dudas, escribe en el área de preguntas: respondemos en un máximo de 2 días hábiles.',
    '[{"id":"zip-b4","name":"Bloque_4_Conectores.zip","storagePath":"claude-n2/Bloque_4_Conectores.zip","type":"zip"}]'::jsonb,
    4
  ),
  (
    'e0000000-0000-0000-0007-000000000029',
    'd0000000-0000-0000-0007-000000000006',
    '4.5 De la cuota vencida al correo',
    '',
    false,
    '',
    'En este caso aprenderás a pasar de la cuota vencida a un correo en borrador. Abre Prompts_Nivel2.html, busca el caso 4.5 y sigue los pasos. Al terminar, revisa tu resultado en la Lista de verificación. Si tienes dudas, escribe en el área de preguntas: respondemos en un máximo de 2 días hábiles.',
    '[{"id":"zip-b4","name":"Bloque_4_Conectores.zip","storagePath":"claude-n2/Bloque_4_Conectores.zip","type":"zip"}]'::jsonb,
    5
  ),
  (
    'e0000000-0000-0000-0007-000000000030',
    'd0000000-0000-0000-0007-000000000006',
    '4.6 Cuando no hay conector',
    '',
    false,
    '',
    'En este caso aprenderás a trabajar cuando una herramienta no tiene conector. Abre Prompts_Nivel2.html, busca el caso 4.6 y sigue los pasos. Al terminar, revisa tu resultado en la Lista de verificación. Si tienes dudas, escribe en el área de preguntas: respondemos en un máximo de 2 días hábiles.',
    '[{"id":"zip-b4","name":"Bloque_4_Conectores.zip","storagePath":"claude-n2/Bloque_4_Conectores.zip","type":"zip"}]'::jsonb,
    6
  ),

  -- Módulo 7 · Bloque 5 · Integración total
  (
    'e0000000-0000-0000-0007-000000000031',
    'd0000000-0000-0000-0007-000000000007',
    '5.1 Cierre del mes de la Academia',
    '',
    false,
    '',
    'En este caso aprenderás a cerrar el mes de un negocio. Abre Prompts_Nivel2.html, busca el caso 5.1 y sigue los pasos. Al terminar, revisa tu resultado en la Lista de verificación. Si tienes dudas, escribe en el área de preguntas: respondemos en un máximo de 2 días hábiles.',
    '[{"id":"zip-b5","name":"Bloque_5_Integracion.zip","storagePath":"claude-n2/Bloque_5_Integracion.zip","type":"zip"}]'::jsonb,
    1
  ),
  (
    'e0000000-0000-0000-0007-000000000032',
    'd0000000-0000-0000-0007-000000000007',
    '5.2 Qué conviene automatizar',
    '',
    false,
    '',
    'En este caso aprenderás a decidir qué conviene automatizar. Abre Prompts_Nivel2.html, busca el caso 5.2 y sigue los pasos. Al terminar, revisa tu resultado en la Lista de verificación. Si tienes dudas, escribe en el área de preguntas: respondemos en un máximo de 2 días hábiles.',
    '[{"id":"zip-b5","name":"Bloque_5_Integracion.zip","storagePath":"claude-n2/Bloque_5_Integracion.zip","type":"zip"}]'::jsonb,
    2
  );

-- Módulo 8 · Clases de actualización: sin lecciones todavía (1 clase en vivo de 2 horas al mes)

COMMIT;
