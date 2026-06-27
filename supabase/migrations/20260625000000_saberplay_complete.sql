-- ============================================================
-- SaberPlay v4: Plataforma educativa multigrado multiasignatura
-- ============================================================

-- 1) MATERIAS: subjects per grade with DBA alignment
create table if not exists public.materias (
  id uuid primary key default gen_random_uuid(),
  nombre text not null,
  grado text not null,
  dba_codes text[] not null default '{}',
  icono text not null default '📚',
  color text not null default '#58CC02',
  created_at timestamptz not null default now()
);

alter table public.materias enable row level security;
create policy "Anyone can read materias" on public.materias for select to authenticated using (true);

-- 2) CURSOS: school groups/courses
create table if not exists public.cursos (
  id uuid primary key default gen_random_uuid(),
  nombre text not null,
  grado text not null,
  institucion text not null,
  docente_id uuid references auth.users(id),
  created_at timestamptz not null default now()
);

alter table public.cursos enable row level security;
create policy "Teachers can manage own cursos" on public.cursos for all to authenticated
  using (public.has_role(auth.uid(), 'teacher') and docente_id = auth.uid())
  with check (public.has_role(auth.uid(), 'teacher') and docente_id = auth.uid());
create policy "Admins can manage all cursos" on public.cursos for all to authenticated
  using (public.has_role(auth.uid(), 'admin')) with check (public.has_role(auth.uid(), 'admin'));
create policy "Students can view their cursos" on public.cursos for select to authenticated
  using (exists (select 1 from public.estudiantes_curso where curso_id = cursos.id and estudiante_id = auth.uid()));

-- 3) ESTUDIANTES_CURSO: many-to-many student-course enrollment
create table if not exists public.estudiantes_curso (
  id uuid primary key default gen_random_uuid(),
  estudiante_id uuid not null references auth.users(id) on delete cascade,
  curso_id uuid not null references public.cursos(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (estudiante_id, curso_id)
);

alter table public.estudiantes_curso enable row level security;
create policy "Teachers can manage enrollments" on public.estudiantes_curso for all to authenticated
  using (public.has_role(auth.uid(), 'teacher'));
create policy "Students can view own enrollments" on public.estudiantes_curso for select to authenticated
  using (estudiante_id = auth.uid());

-- 4) ACTIVIDADES: teacher-created activities
create type public.tipo_actividad as enum ('quiz', 'flashcards', 'dragdrop', 'fillblank', 'orderwords', 'matchcolumns', 'truefalse');

create table if not exists public.actividades (
  id uuid primary key default gen_random_uuid(),
  docente_id uuid not null references auth.users(id) on delete cascade,
  materia_id uuid references public.materias(id),
  curso_id uuid references public.cursos(id),
  titulo text not null,
  descripcion text,
  dba text not null,
  tipo public.tipo_actividad not null default 'quiz',
  fecha_asignacion timestamptz not null default now(),
  fecha_vencimiento timestamptz,
  activa boolean not null default true,
  created_at timestamptz not null default now()
);

alter table public.actividades enable row level security;
create policy "Teachers can manage own actividades" on public.actividades for all to authenticated
  using (public.has_role(auth.uid(), 'teacher') and docente_id = auth.uid())
  with check (public.has_role(auth.uid(), 'teacher') and docente_id = auth.uid());
create policy "Students can view assigned actividades" on public.actividades for select to authenticated
  using (exists (select 1 from public.estudiantes_curso
    where curso_id = actividades.curso_id and estudiante_id = auth.uid()));
create policy "Coordinators can view all" on public.actividades for select to authenticated
  using (public.has_role(auth.uid(), 'admin'));

-- 5) JUEGOS_GENERADOS: AI-generated unique games per student
create table if not exists public.juegos_generados (
  id uuid primary key default gen_random_uuid(),
  actividad_id uuid references public.actividades(id) on delete cascade,
  estudiante_id uuid not null references auth.users(id) on delete cascade,
  tipo public.tipo_actividad not null,
  preguntas jsonb not null,
  completado boolean not null default false,
  score integer default 0,
  total integer default 0,
  tiempo_segundos integer default 0,
  created_at timestamptz not null default now(),
  completed_at timestamptz,
  unique (actividad_id, estudiante_id)
);

create index if not exists juegos_generados_estudiante_idx on public.juegos_generados(estudiante_id);
create index if not exists juegos_generados_actividad_idx on public.juegos_generados(actividad_id);

alter table public.juegos_generados enable row level security;
create policy "Students can view own games" on public.juegos_generados for select to authenticated
  using (estudiante_id = auth.uid());
create policy "Students can update own games" on public.juegos_generados for update to authenticated
  using (estudiante_id = auth.uid());
create policy "Teachers can view their students games" on public.juegos_generados for select to authenticated
  using (public.has_role(auth.uid(), 'teacher') or public.has_role(auth.uid(), 'admin'));

-- 6) LOGROS: achievement definitions
create table if not exists public.logros (
  id uuid primary key default gen_random_uuid(),
  nombre text not null,
  descripcion text not null,
  icono text not null default '🏆',
  condicion jsonb not null default '{}',
  created_at timestamptz not null default now()
);

alter table public.logros enable row level security;
create policy "Anyone can read logros" on public.logros for select to authenticated using (true);

-- 7) LOGROS_ESTUDIANTE: student achievements
create table if not exists public.logros_estudiante (
  id uuid primary key default gen_random_uuid(),
  estudiante_id uuid not null references auth.users(id) on delete cascade,
  logro_id uuid not null references public.logros(id) on delete cascade,
  fecha timestamptz not null default now(),
  unique (estudiante_id, logro_id)
);

alter table public.logros_estudiante enable row level security;
create policy "Students can view own logros" on public.logros_estudiante for select to authenticated
  using (estudiante_id = auth.uid());
create policy "Teachers can view student logros" on public.logros_estudiante for select to authenticated
  using (public.has_role(auth.uid(), 'teacher') or public.has_role(auth.uid(), 'admin'));

-- 8) DIAGNOSTICOS: diagnostic test results
create table if not exists public.diagnosticos (
  id uuid primary key default gen_random_uuid(),
  estudiante_id uuid not null references auth.users(id) on delete cascade,
  materia_id uuid references public.materias(id),
  nivel_detectado text not null,
  puntaje integer not null,
  total integer not null,
  respuestas jsonb not null default '[]',
  created_at timestamptz not null default now()
);

alter table public.diagnosticos enable row level security;
create policy "Students can view own diagnosticos" on public.diagnosticos for select to authenticated
  using (estudiante_id = auth.uid());
create policy "Teachers can view student diagnosticos" on public.diagnosticos for select to authenticated
  using (public.has_role(auth.uid(), 'teacher') or public.has_role(auth.uid(), 'admin'));

-- 9) SEED: materias for all grades 1-11
insert into public.materias (nombre, grado, dba_codes, icono, color) values
  ('Matematicas', '1°', ARRAY['DBA 1','DBA 2','DBA 3','DBA 4','DBA 5','DBA 6','DBA 7','DBA 8'], '🔢', '#1CB0F6'),
  ('Matematicas', '2°', ARRAY['DBA 1','DBA 2','DBA 3','DBA 4','DBA 5','DBA 6','DBA 7','DBA 8'], '🔢', '#1CB0F6'),
  ('Matematicas', '3°', ARRAY['DBA 1','DBA 2','DBA 3','DBA 4','DBA 5','DBA 6','DBA 7','DBA 8'], '🔢', '#1CB0F6'),
  ('Matematicas', '4°', ARRAY['DBA 1','DBA 2','DBA 3','DBA 4','DBA 5','DBA 6','DBA 7','DBA 8'], '🔢', '#1CB0F6'),
  ('Matematicas', '5°', ARRAY['DBA 1','DBA 2','DBA 3','DBA 4','DBA 5','DBA 6','DBA 7','DBA 8'], '🔢', '#1CB0F6'),
  ('Matematicas', '6°', ARRAY['DBA 1','DBA 2','DBA 3','DBA 4','DBA 5','DBA 6','DBA 7','DBA 8'], '🔢', '#1CB0F6'),
  ('Matematicas', '7°', ARRAY['DBA 1','DBA 2','DBA 3','DBA 4','DBA 5','DBA 6','DBA 7','DBA 8'], '🔢', '#1CB0F6'),
  ('Matematicas', '8°', ARRAY['DBA 1','DBA 2','DBA 3','DBA 4','DBA 5','DBA 6','DBA 7','DBA 8'], '🔢', '#1CB0F6'),
  ('Matematicas', '9°', ARRAY['DBA 1','DBA 2','DBA 3','DBA 4','DBA 5','DBA 6','DBA 7','DBA 8'], '🔢', '#1CB0F6'),
  ('Ingles', '1°', ARRAY['DBA 1','DBA 2','DBA 3','DBA 4','DBA 5','DBA 6','DBA 7','DBA 8'], '🇬🇧', '#58CC02'),
  ('Ingles', '2°', ARRAY['DBA 1','DBA 2','DBA 3','DBA 4','DBA 5','DBA 6','DBA 7','DBA 8'], '🇬🇧', '#58CC02'),
  ('Ingles', '3°', ARRAY['DBA 1','DBA 2','DBA 3','DBA 4','DBA 5','DBA 6','DBA 7','DBA 8'], '🇬🇧', '#58CC02'),
  ('Ingles', '4°', ARRAY['DBA 1','DBA 2','DBA 3','DBA 4','DBA 5','DBA 6','DBA 7','DBA 8'], '🇬🇧', '#58CC02'),
  ('Ingles', '5°', ARRAY['DBA 1','DBA 2','DBA 3','DBA 4','DBA 5','DBA 6','DBA 7','DBA 8'], '🇬🇧', '#58CC02'),
  ('Ingles', '6°', ARRAY['DBA 1','DBA 2','DBA 3','DBA 4','DBA 5','DBA 6','DBA 7','DBA 8'], '🇬🇧', '#58CC02'),
  ('Ingles', '7°', ARRAY['DBA 1','DBA 2','DBA 3','DBA 4','DBA 5','DBA 6','DBA 7','DBA 8'], '🇬🇧', '#58CC02'),
  ('Ingles', '8°', ARRAY['DBA 1','DBA 2','DBA 3','DBA 4','DBA 5','DBA 6','DBA 7','DBA 8'], '🇬🇧', '#58CC02'),
  ('Ingles', '9°', ARRAY['DBA 1','DBA 2','DBA 3','DBA 4','DBA 5','DBA 6','DBA 7','DBA 8'], '🇬🇧', '#58CC02'),
  ('Lenguaje', '1°', ARRAY['DBA 1','DBA 2','DBA 3','DBA 4','DBA 5','DBA 6','DBA 7','DBA 8'], '📖', '#FF4B4B'),
  ('Lenguaje', '2°', ARRAY['DBA 1','DBA 2','DBA 3','DBA 4','DBA 5','DBA 6','DBA 7','DBA 8'], '📖', '#FF4B4B'),
  ('Lenguaje', '3°', ARRAY['DBA 1','DBA 2','DBA 3','DBA 4','DBA 5','DBA 6','DBA 7','DBA 8'], '📖', '#FF4B4B'),
  ('Lenguaje', '4°', ARRAY['DBA 1','DBA 2','DBA 3','DBA 4','DBA 5','DBA 6','DBA 7','DBA 8'], '📖', '#FF4B4B'),
  ('Lenguaje', '5°', ARRAY['DBA 1','DBA 2','DBA 3','DBA 4','DBA 5','DBA 6','DBA 7','DBA 8'], '📖', '#FF4B4B'),
  ('Lenguaje', '6°', ARRAY['DBA 1','DBA 2','DBA 3','DBA 4','DBA 5','DBA 6','DBA 7','DBA 8'], '📖', '#FF4B4B'),
  ('Lenguaje', '7°', ARRAY['DBA 1','DBA 2','DBA 3','DBA 4','DBA 5','DBA 6','DBA 7','DBA 8'], '📖', '#FF4B4B'),
  ('Lenguaje', '8°', ARRAY['DBA 1','DBA 2','DBA 3','DBA 4','DBA 5','DBA 6','DBA 7','DBA 8'], '📖', '#FF4B4B'),
  ('Lenguaje', '9°', ARRAY['DBA 1','DBA 2','DBA 3','DBA 4','DBA 5','DBA 6','DBA 7','DBA 8'], '📖', '#FF4B4B'),
  ('Ciencias', '1°', ARRAY['DBA 1','DBA 2','DBA 3','DBA 4','DBA 5','DBA 6','DBA 7','DBA 8'], '🔬', '#FFC800'),
  ('Ciencias', '2°', ARRAY['DBA 1','DBA 2','DBA 3','DBA 4','DBA 5','DBA 6','DBA 7','DBA 8'], '🔬', '#FFC800'),
  ('Ciencias', '3°', ARRAY['DBA 1','DBA 2','DBA 3','DBA 4','DBA 5','DBA 6','DBA 7','DBA 8'], '🔬', '#FFC800'),
  ('Ciencias', '4°', ARRAY['DBA 1','DBA 2','DBA 3','DBA 4','DBA 5','DBA 6','DBA 7','DBA 8'], '🔬', '#FFC800'),
  ('Ciencias', '5°', ARRAY['DBA 1','DBA 2','DBA 3','DBA 4','DBA 5','DBA 6','DBA 7','DBA 8'], '🔬', '#FFC800'),
  ('Ciencias', '6°', ARRAY['DBA 1','DBA 2','DBA 3','DBA 4','DBA 5','DBA 6','DBA 7','DBA 8'], '🔬', '#FFC800'),
  ('Ciencias', '7°', ARRAY['DBA 1','DBA 2','DBA 3','DBA 4','DBA 5','DBA 6','DBA 7','DBA 8'], '🔬', '#FFC800'),
  ('Ciencias', '8°', ARRAY['DBA 1','DBA 2','DBA 3','DBA 4','DBA 5','DBA 6','DBA 7','DBA 8'], '🔬', '#FFC800'),
  ('Ciencias', '9°', ARRAY['DBA 1','DBA 2','DBA 3','DBA 4','DBA 5','DBA 6','DBA 7','DBA 8'], '🔬', '#FFC800'),
  ('Sociales', '1°', ARRAY['DBA 1','DBA 2','DBA 3','DBA 4','DBA 5','DBA 6','DBA 7','DBA 8'], '🌎', '#1CB0F6'),
  ('Sociales', '2°', ARRAY['DBA 1','DBA 2','DBA 3','DBA 4','DBA 5','DBA 6','DBA 7','DBA 8'], '🌎', '#1CB0F6'),
  ('Sociales', '3°', ARRAY['DBA 1','DBA 2','DBA 3','DBA 4','DBA 5','DBA 6','DBA 7','DBA 8'], '🌎', '#1CB0F6'),
  ('Sociales', '4°', ARRAY['DBA 1','DBA 2','DBA 3','DBA 4','DBA 5','DBA 6','DBA 7','DBA 8'], '🌎', '#1CB0F6'),
  ('Sociales', '5°', ARRAY['DBA 1','DBA 2','DBA 3','DBA 4','DBA 5','DBA 6','DBA 7','DBA 8'], '🌎', '#1CB0F6'),
  ('Sociales', '6°', ARRAY['DBA 1','DBA 2','DBA 3','DBA 4','DBA 5','DBA 6','DBA 7','DBA 8'], '🌎', '#1CB0F6'),
  ('Sociales', '7°', ARRAY['DBA 1','DBA 2','DBA 3','DBA 4','DBA 5','DBA 6','DBA 7','DBA 8'], '🌎', '#1CB0F6'),
  ('Sociales', '8°', ARRAY['DBA 1','DBA 2','DBA 3','DBA 4','DBA 5','DBA 6','DBA 7','DBA 8'], '🌎', '#1CB0F6'),
  ('Sociales', '9°', ARRAY['DBA 1','DBA 2','DBA 3','DBA 4','DBA 5','DBA 6','DBA 7','DBA 8'], '🌎', '#1CB0F6')
on conflict do nothing;

-- 10) SEED: logros
insert into public.logros (nombre, descripcion, icono, condicion) values
  ('Primer juego', 'Completa tu primer juego', '🎮', '{"type":"games_completed","count":1}'),
  ('Racha de 3', 'Mantén una racha de 3 días', '🔥', '{"type":"streak","days":3}'),
  ('Racha de 7', 'Mantén una racha de 7 días', '💪', '{"type":"streak","days":7}'),
  ('Matemático inicial', 'Completa 3 juegos de Matemáticas', '🔢', '{"type":"subject_games","subject":"Matematicas","count":3}'),
  ('English Learner', 'Completa 3 juegos de Inglés', '🇬🇧', '{"type":"subject_games","subject":"Ingles","count":3}'),
  ('Lector voraz', 'Completa 3 juegos de Lenguaje', '📖', '{"type":"subject_games","subject":"Lenguaje","count":3}'),
  ('Científico', 'Completa 3 juegos de Ciencias', '🔬', '{"type":"subject_games","subject":"Ciencias","count":3}'),
  ('100 preguntas', 'Responde 100 preguntas correctamente', '❓', '{"type":"correct_answers","count":100}'),
  ('DBA dominado', 'Obtén 100% en un DBA', '⭐', '{"type":"dba_perfect","count":1}'),
  ('Velocista', 'Completa un juego en menos de 2 min', '⚡', '{"type":"speed_run","seconds":120}')
on conflict do nothing;

-- Add grado column to profiles if missing
alter table public.profiles add column if not exists grado text;
alter table public.profiles add column if not exists institucion text;
