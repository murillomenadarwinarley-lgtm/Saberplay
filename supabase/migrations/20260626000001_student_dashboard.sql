-- Columnas para XP, nivel, racha, ligas, corazones
alter table public.profiles 
  add column if not exists xp integer not null default 0,
  add column if not exists level integer not null default 1,
  add column if not exists streak_days integer not null default 0,
  add column if not exists last_active_date date,
  add column if not exists league_tier text not null default 'bronce',
  add column if not exists league_division integer not null default 3,
  add column if not exists hearts integer not null default 5,
  add column if not exists max_hearts integer not null default 5,
  add column if not exists total_games_done integer not null default 0,
  add column if not exists total_xp_earned integer not null default 0;

-- Actividad diaria para la racha
create table if not exists public.daily_activity (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  activity_date date not null,
  xp_earned integer not null default 0,
  games_done integer not null default 0,
  unique (user_id, activity_date)
);
alter table public.daily_activity enable row level security;
create policy "Users can view own daily activity"
  on public.daily_activity for select to authenticated
  using (auth.uid() = user_id);
create policy "Users can insert own daily activity"
  on public.daily_activity for insert to authenticated
  with check (auth.uid() = user_id);

-- Desafíos diarios
create table if not exists public.daily_challenges (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text,
  xp_reward integer not null default 50,
  requirement_type text not null,
  requirement_count integer not null default 1,
  icon text default '🎯',
  active boolean not null default true
);
alter table public.daily_challenges enable row level security;
create policy "Anyone can view daily challenges"
  on public.daily_challenges for select to authenticated
  using (true);

-- Progreso del estudiante en desafíos
create table if not exists public.student_challenges (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references auth.users(id) on delete cascade,
  challenge_id uuid not null references public.daily_challenges(id) on delete cascade,
  progress integer not null default 0,
  completed boolean not null default false,
  claimed boolean not null default false,
  challenge_date date not null default current_date,
  unique (student_id, challenge_id, challenge_date)
);
alter table public.student_challenges enable row level security;
create policy "Students can view own challenges"
  on public.student_challenges for select to authenticated
  using (auth.uid() = student_id);
create policy "Students can insert own challenges"
  on public.student_challenges for insert to authenticated
  with check (auth.uid() = student_id);
create policy "Students can update own challenges"
  on public.student_challenges for update to authenticated
  using (auth.uid() = student_id);

-- Ligas semanales
create table if not exists public.leagues (
  id uuid primary key default gen_random_uuid(),
  tier text not null,
  division integer not null default 1,
  week_start date not null,
  week_end date not null,
  unique (tier, division, week_start, week_end)
);
alter table public.leagues enable row level security;
create policy "Anyone can view leagues"
  on public.leagues for select to authenticated
  using (true);

create table if not exists public.league_participants (
  id uuid primary key default gen_random_uuid(),
  league_id uuid not null references public.leagues(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  xp_earned integer not null default 0,
  rank_ integer,
  unique (league_id, user_id)
);
alter table public.league_participants enable row level security;
create policy "Users can view own league"
  on public.league_participants for select to authenticated
  using (auth.uid() = user_id);

-- Logros / medallas mensuales
create table if not exists public.medallas (
  id uuid primary key default gen_random_uuid(),
  nombre text not null,
  descripcion text,
  icono text default '🏅',
  mes integer not null,
  anio integer not null,
  unique (mes, anio)
);
alter table public.medallas enable row level security;
create policy "Anyone can view medallas"
  on public.medallas for select to authenticated
  using (true);

create table if not exists public.medallas_estudiante (
  id uuid primary key default gen_random_uuid(),
  estudiante_id uuid not null references auth.users(id) on delete cascade,
  medalla_id uuid not null references public.medallas(id) on delete cascade,
  fecha_obtenida timestamptz not null default now(),
  unique (estudiante_id, medalla_id)
);
alter table public.medallas_estudiante enable row level security;
create policy "Students can view own medallas"
  on public.medallas_estudiante for select to authenticated
  using (auth.uid() = estudiante_id);

-- Seed desafíos diarios
insert into public.daily_challenges (title, description, xp_reward, requirement_type, requirement_count, icon) values
  ('Racha del día', 'Completa 1 juego hoy', 30, 'games', 1, '🔥'),
  ('Matemático veloz', 'Responde 5 preguntas de Matemáticas', 50, 'subject_games', 5, '🧮'),
  ('Lectura activa', 'Completa 2 juegos de Español', 40, 'subject_games', 2, '📖'),
  ('Explorador científico', 'Juega 1 juego de Ciencias', 40, 'subject_games', 1, '🔬'),
  ('Repaso completo', 'Completa 3 juegos en total', 60, 'games', 3, '📚'),
  ('Sin errores', 'Consigue 100% en un juego', 80, 'perfect_score', 1, '💯'),
  ('Súper racha', 'Juega 2 juegos consecutivos', 50, 'streak', 2, '⚡')
on conflict do nothing;
