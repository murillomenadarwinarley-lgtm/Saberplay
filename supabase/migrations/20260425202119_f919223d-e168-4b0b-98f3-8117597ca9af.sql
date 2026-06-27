-- ============================================================
-- EduPlay v3: módulo académico (preguntas, sesiones, respuestas, métricas)
-- ============================================================

-- 1) QUESTIONS: banco de preguntas alineadas a DBA
create table if not exists public.questions (
  id uuid primary key default gen_random_uuid(),
  dba text not null,
  competency text not null,
  grade text not null default '9',
  question text not null,
  options jsonb not null,
  correct_index integer not null,
  difficulty text not null default 'medium',
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.questions enable row level security;

create policy "Authenticated can read active questions"
on public.questions for select
to authenticated
using (active = true);

create policy "Admins can manage questions"
on public.questions for all
to authenticated
using (public.has_role(auth.uid(), 'admin'))
with check (public.has_role(auth.uid(), 'admin'));

create trigger questions_set_updated_at
before update on public.questions
for each row execute function public.set_updated_at();

-- 2) RESULTS: una fila por sesión de juego completada
create table if not exists public.results (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null,
  score integer not null,
  total integer not null,
  percentage numeric(5,2) not null,
  duration_seconds integer,
  strengths jsonb not null default '[]'::jsonb,
  weaknesses jsonb not null default '[]'::jsonb,
  by_dba jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists results_user_id_idx on public.results(user_id);
create index if not exists results_created_at_idx on public.results(created_at desc);

alter table public.results enable row level security;

create policy "Users can view own results"
on public.results for select
to authenticated
using (auth.uid() = user_id);

create policy "Users can insert own results"
on public.results for insert
to authenticated
with check (auth.uid() = user_id);

create policy "Teachers can view all results"
on public.results for select
to authenticated
using (public.has_role(auth.uid(), 'teacher') or public.has_role(auth.uid(), 'admin'));

-- 3) ANSWERS: detalle por pregunta (para análisis fino)
create table if not exists public.result_answers (
  id uuid primary key default gen_random_uuid(),
  result_id uuid not null references public.results(id) on delete cascade,
  user_id uuid not null,
  dba text not null,
  competency text,
  question_id uuid,
  selected_index integer,
  correct boolean not null,
  time_ms integer,
  created_at timestamptz not null default now()
);

create index if not exists result_answers_result_id_idx on public.result_answers(result_id);
create index if not exists result_answers_user_id_idx on public.result_answers(user_id);

alter table public.result_answers enable row level security;

create policy "Users can view own answers"
on public.result_answers for select
to authenticated
using (auth.uid() = user_id);

create policy "Users can insert own answers"
on public.result_answers for insert
to authenticated
with check (auth.uid() = user_id);

create policy "Teachers can view all answers"
on public.result_answers for select
to authenticated
using (public.has_role(auth.uid(), 'teacher') or public.has_role(auth.uid(), 'admin'));

-- 4) PERFORMANCE_METRICS: resumen agregado por usuario/DBA
create table if not exists public.performance_metrics (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null,
  dba text not null,
  attempts integer not null default 0,
  correct integer not null default 0,
  accuracy numeric(5,2) not null default 0,
  last_updated timestamptz not null default now(),
  unique (user_id, dba)
);

create index if not exists performance_metrics_user_id_idx on public.performance_metrics(user_id);

alter table public.performance_metrics enable row level security;

create policy "Users can view own metrics"
on public.performance_metrics for select
to authenticated
using (auth.uid() = user_id);

create policy "Users can upsert own metrics"
on public.performance_metrics for insert
to authenticated
with check (auth.uid() = user_id);

create policy "Users can update own metrics"
on public.performance_metrics for update
to authenticated
using (auth.uid() = user_id);

create policy "Teachers can view all metrics"
on public.performance_metrics for select
to authenticated
using (public.has_role(auth.uid(), 'teacher') or public.has_role(auth.uid(), 'admin'));

-- 5) Seed inicial de preguntas (DBA grado 9° inglés)
insert into public.questions (dba, competency, grade, question, options, correct_index) values
('DBA 1 · 9°', 'Reading — main idea', '9',
 'Read: "Maria lives in Bogotá. Every morning she walks to school with her brother. They usually arrive at 7 a.m." — What is the text mainly about?',
 '["Maria''s school subjects","Maria''s daily routine to school","The weather in Bogotá","Maria''s favorite hobby"]'::jsonb, 1),
('DBA 3 · 9°', 'Reading — specific information', '9',
 'Read the email: "Hi Tom, the meeting is on Friday at 4 p.m. in classroom 302. Please bring your notebook." — Where will the meeting be?',
 '["At 4 p.m.","On Friday","In classroom 302","In Tom''s house"]'::jsonb, 2),
('DBA 4 · 9°', 'Writing — past simple', '9',
 'Choose the correct sentence to describe what you did yesterday:',
 '["Yesterday I go to the cinema with my friends.","Yesterday I went to the cinema with my friends.","Yesterday I going to the cinema with my friends.","Yesterday I gone to the cinema with my friends."]'::jsonb, 1),
('DBA 2 · 9°', 'Speaking — opinions', '9',
 'Your classmate says: "I think social media is bad for teenagers." What is the BEST way to give your opinion politely?',
 '["You are completely wrong.","I don''t care about that.","I see your point, but I think it also has benefits.","Whatever, it doesn''t matter."]'::jsonb, 2),
('DBA 7 · 9°', 'Speaking — describing actions', '9',
 'Look at the picture: a boy is playing soccer in the park. Choose the correct description:',
 '["He plays soccer in the park.","He played soccer in the park.","He is playing soccer in the park.","He has played soccer in the park."]'::jsonb, 2),
('DBA 5 · 9°', 'Speaking — short conversations', '9',
 'A: "Would you like to go to the museum on Saturday?" — Choose the most natural reply:',
 '["Yes, I am.","Sure, I''d love to. What time?","No, thank you very much for the museum.","I went yesterday with you."]'::jsonb, 1),
('DBA 6 · 9°', 'Listening — purpose of a text', '9',
 'You hear: "Attention students, the science lab will be closed tomorrow due to maintenance." — What is the purpose of this announcement?',
 '["To invite students to a party","To inform about a closure","To sell laboratory equipment","To ask for volunteers"]'::jsonb, 1),
('DBA 8 · 9°', 'Writing — connectors', '9',
 'Choose the connector that best completes the sentence: "I wanted to go out, ___ it was raining heavily."',
 '["because","so","but","and"]'::jsonb, 2)
on conflict do nothing;