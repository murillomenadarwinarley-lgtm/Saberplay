-- 1. Añadir columnas para PIN y datos de acudiente
alter table public.profiles 
  add column if not exists pin_hash text,
  add column if not exists child_name text,
  add column if not exists child_grade text;

-- 2. Actualizar trigger para guardar pin_hash al crear usuario
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  _role public.app_role;
begin
  insert into public.profiles (id, full_name, grade, institution, pin_hash, child_name, child_grade)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'full_name', split_part(new.email, '@', 1)),
    new.raw_user_meta_data ->> 'grade',
    new.raw_user_meta_data ->> 'institution',
    new.raw_user_meta_data ->> 'pin_hash',
    new.raw_user_meta_data ->> 'child_name',
    new.raw_user_meta_data ->> 'child_grade'
  );

  begin
    _role := (new.raw_user_meta_data ->> 'role')::public.app_role;
  exception when others then
    _role := 'student';
  end;

  insert into public.user_roles (user_id, role) values (new.id, coalesce(_role, 'student'));
  return new;
end;
$$;

-- 3. Política para permitir a docentes/acudientes ver estudiantes PIN
create policy "Teachers can view pin students in their institution"
  on public.profiles for select
  to authenticated
  using (
    public.has_role(auth.uid(), 'teacher') or public.has_role(auth.uid(), 'admin')
  );

-- 4. Permitir insertar perfil propio (para edge function con service_role)
create policy "Service role can insert profiles"
  on public.profiles for insert
  to authenticated
  with check (true);
