import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Logo } from "@/components/Logo";
import { GraduationCap, Users, Heart, Building2, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useAuth, roleHomePath, AppRole } from "@/hooks/useAuth";

const roles: { id: AppRole; label: string; icon: typeof GraduationCap }[] = [
  { id: "student", label: "Estudiante", icon: GraduationCap },
  { id: "teacher", label: "Docente", icon: Users },
  { id: "parent", label: "Acudiente", icon: Heart },
  { id: "admin", label: "Coordinador", icon: Building2 },
];

const grades = ["1°", "2°", "3°", "4°", "5°", "6°", "7°", "8°", "9°", "10°", "11°"];

const subjectOptions = [
  "Matemáticas", "Ciencias", "Español", "Sociales",
  "Inglés", "Educación Física", "Artes", "Tecnología",
];

const loginSchema = z.object({
  email: z.string().trim().email("Correo inválido").max(255),
  password: z.string().min(6, "Mínimo 6 caracteres").max(72),
});

const registerSchema = loginSchema.extend({
  full_name: z.string().trim().min(2, "Mínimo 2 caracteres").max(100),
  grade: z.string().trim().max(20).optional(),
  institution: z.string().trim().max(150).optional(),
  child_name: z.string().trim().max(100).optional(),
  subjects: z.array(z.string()).optional(),
});

const Auth = () => {
  const navigate = useNavigate();
  const { user, role, loading } = useAuth();
  const [mode, setMode] = useState<"login" | "register">("login");
  const [selectedRole, setSelectedRole] = useState<AppRole>("student");
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({
    email: "",
    password: "",
    full_name: "",
    grade: "9°",
    institution: "",
    child_name: "",
  });
  const [subjects, setSubjects] = useState<string[]>([]);

  useEffect(() => {
    if (!loading && user && role) {
      navigate(roleHomePath(role), { replace: true });
    }
  }, [user, role, loading, navigate]);

  const update = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.value }));

  const toggleSubject = (s: string) => {
    setSubjects((prev) =>
      prev.includes(s) ? prev.filter((x) => x !== s) : [...prev, s]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);

    try {
      if (mode === "login") {
        const parsed = loginSchema.safeParse(form);
        if (!parsed.success) { toast.error(parsed.error.issues[0].message); return; }
        const { error } = await supabase.auth.signInWithPassword({
          email: parsed.data.email,
          password: parsed.data.password,
        });
        if (error) {
          toast.error(error.message === "Invalid login credentials"
            ? "Correo o contraseña incorrectos" : error.message);
          return;
        }
        toast.success("¡Bienvenido de nuevo!");
      } else {
        const payload = { ...form, full_name: form.full_name, subjects };
        const parsed = registerSchema.safeParse(payload);
        if (!parsed.success) { toast.error(parsed.error.issues[0].message); return; }
        const { error } = await supabase.auth.signUp({
          email: parsed.data.email,
          password: parsed.data.password,
          options: {
            emailRedirectTo: `${window.location.origin}/auth`,
            data: {
              full_name: parsed.data.full_name,
              grade: parsed.data.grade,
              institution: parsed.data.institution,
              child_name: parsed.data.child_name,
              subjects: parsed.data.subjects,
              role: selectedRole,
            },
          },
        });
        if (error) {
          toast.error(error.message.includes("already registered")
            ? "Este correo ya está registrado." : error.message);
          return;
        }
        toast.success("¡Cuenta creada!");
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#D4F0FD] to-white flex flex-col">
      <header className="container py-4">
        <Logo />
      </header>
      <main className="flex-1 container flex items-center justify-center py-8">
        <div className="w-full max-w-xl bg-white rounded-3xl border-2 border-gray-100 shadow-[0_2px_12px_rgba(0,0,0,0.08)] p-8 animate-fade-in-up">
          <div className="flex items-center justify-center gap-2 text-[#58CC02] mb-2">
            <Sparkles className="h-5 w-5" />
            <span className="text-sm font-bold">SaberPlay</span>
          </div>
          <h1 className="text-3xl font-extrabold text-center text-[#1A1A2E]">
            {mode === "login" ? "¡Hola de nuevo!" : "Crea tu cuenta"}
          </h1>
          <p className="text-center text-gray-500 mt-1 text-sm">
            {mode === "login" ? "Ingresa a tu cuenta de SaberPlay" : "Únete a la plataforma educativa gamificada"}
          </p>

          {mode === "register" && (
            <div className="mt-6">
              <Label className="mb-2 block text-sm font-bold text-gray-500">Soy</Label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {roles.map((r) => {
                  const active = r.id === selectedRole;
                  return (
                    <button
                      key={r.id}
                      type="button"
                      onClick={() => setSelectedRole(r.id)}
                      className={`flex flex-col items-center gap-1 p-3 rounded-2xl border-2 transition-all ${
                        active
                          ? "border-[#58CC02] bg-[#E5F5D6] -translate-y-0.5 shadow-[0_3px_0_0_#3F9E00]"
                          : "border-gray-200 bg-gray-50 hover:border-[#58CC02]"
                      }`}
                    >
                      <r.icon className={`h-5 w-5 ${active ? "text-[#58CC02]" : "text-gray-400"}`} />
                      <span className={`text-xs font-bold ${active ? "text-[#3F9E00]" : "text-gray-500"}`}>{r.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            {mode === "register" && (
              <>
                <div>
                  <Label htmlFor="full_name" className="text-sm font-bold text-gray-500">Nombre completo</Label>
                  <Input id="full_name" value={form.full_name} onChange={update("full_name")}
                    placeholder="María Gómez" required maxLength={100} className="h-12 rounded-xl mt-1 border-2 border-gray-200" />
                </div>

                {selectedRole === "student" && (
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <Label htmlFor="grade" className="text-sm font-bold text-gray-500">Grado</Label>
                      <select id="grade" value={form.grade} onChange={update("grade")}
                        className="w-full h-12 rounded-xl border-2 border-gray-200 px-3 font-semibold mt-1">
                        {grades.map((g) => <option key={g} value={g}>{g}</option>)}
                      </select>
                    </div>
                    <div>
                      <Label htmlFor="institution" className="text-sm font-bold text-gray-500">Institución</Label>
                      <Input id="institution" value={form.institution} onChange={update("institution")}
                        placeholder="Nombre del colegio" maxLength={150} className="h-12 rounded-xl mt-1 border-2 border-gray-200" />
                    </div>
                  </div>
                )}

                {selectedRole === "teacher" && (
                  <div className="space-y-3">
                    <div>
                      <Label className="text-sm font-bold text-gray-500">Materias que enseña</Label>
                      <div className="grid grid-cols-2 gap-2 mt-1">
                        {subjectOptions.map((s) => {
                          const selected = subjects.includes(s);
                          return (
                            <button
                              key={s}
                              type="button"
                              onClick={() => toggleSubject(s)}
                              className={`text-sm font-semibold py-2 px-3 rounded-xl border-2 text-left transition-all ${
                                selected
                                  ? "border-[#58CC02] bg-[#E5F5D6] text-[#3F9E00]"
                                  : "border-gray-200 bg-gray-50 text-gray-500 hover:border-[#58CC02]"
                              }`}
                            >
                              {s}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                    <div>
                      <Label htmlFor="institution" className="text-sm font-bold text-gray-500">Institución</Label>
                      <Input id="institution" value={form.institution} onChange={update("institution")}
                        placeholder="Nombre del colegio" maxLength={150} className="h-12 rounded-xl mt-1 border-2 border-gray-200" />
                    </div>
                  </div>
                )}

                {selectedRole === "parent" && (
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <Label htmlFor="child_name" className="text-sm font-bold text-gray-500">Nombre del hijo/a</Label>
                      <Input id="child_name" value={form.child_name} onChange={update("child_name")}
                        placeholder="Nombre del estudiante" maxLength={100} className="h-12 rounded-xl mt-1 border-2 border-gray-200" />
                    </div>
                    <div>
                      <Label htmlFor="institution" className="text-sm font-bold text-gray-500">Institución</Label>
                      <Input id="institution" value={form.institution} onChange={update("institution")}
                        placeholder="Nombre del colegio" maxLength={150} className="h-12 rounded-xl mt-1 border-2 border-gray-200" />
                    </div>
                  </div>
                )}

                {selectedRole === "admin" && (
                  <div>
                    <Label htmlFor="institution" className="text-sm font-bold text-gray-500">Institución</Label>
                    <Input id="institution" value={form.institution} onChange={update("institution")}
                      placeholder="Nombre del colegio" maxLength={150} className="h-12 rounded-xl mt-1 border-2 border-gray-200" />
                  </div>
                )}
              </>
            )}
            <div>
              <Label htmlFor="email" className="text-sm font-bold text-gray-500">Correo electrónico</Label>
              <Input id="email" type="email" value={form.email} onChange={update("email")}
                placeholder="tu@correo.com" required maxLength={255} autoComplete="email"
                className="h-12 rounded-xl mt-1 border-2 border-gray-200" />
            </div>
            <div>
              <Label htmlFor="password" className="text-sm font-bold text-gray-500">Contraseña</Label>
              <Input id="password" type="password" value={form.password} onChange={update("password")}
                placeholder="••••••••" required minLength={6} maxLength={72}
                autoComplete={mode === "login" ? "current-password" : "new-password"}
                className="h-12 rounded-xl mt-1 border-2 border-gray-200" />
            </div>

            <Button type="submit" size="lg" className="w-full bg-[#58CC02] hover:bg-[#3F9E00] text-white font-extrabold shadow-[0_4px_0_0_#3F9E00] active:translate-y-1 active:shadow-none rounded-xl" disabled={submitting}>
              {submitting ? "Procesando…" : mode === "login" ? "Ingresar" : "Crear cuenta"}
            </Button>
          </form>

          <div className="mt-5 text-center text-sm text-gray-500">
            {mode === "login" ? "¿No tienes cuenta? " : "¿Ya tienes cuenta? "}
            <button
              type="button"
              className="text-[#58CC02] font-bold hover:underline"
              onClick={() => setMode(mode === "login" ? "register" : "login")}
            >
              {mode === "login" ? "Regístrate" : "Inicia sesión"}
            </button>
          </div>
          <div className="mt-3 text-center">
            <Link to="/" className="text-xs text-gray-400 hover:text-gray-600">← Volver al inicio</Link>
          </div>
        </div>
      </main>
    </div>
  );
};

export default Auth;
