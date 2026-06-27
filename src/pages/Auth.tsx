import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Logo } from "@/components/Logo";
import { GraduationCap, Users, Heart, Building2 } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useAuth, roleHomePath, AppRole } from "@/hooks/useAuth";

const roles: { id: AppRole; label: string; icon: typeof GraduationCap }[] = [
  { id: "student", label: "Estudiante", icon: GraduationCap },
  { id: "teacher", label: "Docente", icon: Users },
  { id: "parent", label: "Acudiente", icon: Heart },
  { id: "admin", label: "Coordinador", icon: Building2 },
];

const loginSchema = z.object({
  email: z.string().trim().email("Correo inválido").max(255),
  password: z.string().min(6, "Mínimo 6 caracteres").max(72),
});

const registerSchema = loginSchema.extend({
  full_name: z.string().trim().min(2, "Mínimo 2 caracteres").max(100),
  grade: z.string().trim().max(20).optional(),
  institution: z.string().trim().max(150).optional(),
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
  });

  // Si ya hay sesión, redirige al dashboard correspondiente
  useEffect(() => {
    if (!loading && user && role) {
      navigate(roleHomePath(role), { replace: true });
    }
  }, [user, role, loading, navigate]);

  const update = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.value }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);

    try {
      if (mode === "login") {
        const parsed = loginSchema.safeParse(form);
        if (!parsed.success) {
          toast.error(parsed.error.issues[0].message);
          return;
        }
        const { error } = await supabase.auth.signInWithPassword({
          email: parsed.data.email,
          password: parsed.data.password,
        });
        if (error) {
          toast.error(error.message === "Invalid login credentials"
            ? "Correo o contraseña incorrectos"
            : error.message);
          return;
        }
        toast.success("¡Bienvenido de nuevo!");
      } else {
        const parsed = registerSchema.safeParse({ ...form, full_name: form.full_name });
        if (!parsed.success) {
          toast.error(parsed.error.issues[0].message);
          return;
        }
        const redirectUrl = `${window.location.origin}/`;
        const { error } = await supabase.auth.signUp({
          email: parsed.data.email,
          password: parsed.data.password,
          options: {
            emailRedirectTo: redirectUrl,
            data: {
              full_name: parsed.data.full_name,
              grade: parsed.data.grade,
              institution: parsed.data.institution,
              role: selectedRole,
            },
          },
        });
        if (error) {
          toast.error(error.message.includes("already registered")
            ? "Este correo ya está registrado. Inicia sesión."
            : error.message);
          return;
        }
        toast.success("¡Cuenta creada! Entrando…");
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-sky flex flex-col">
      <header className="container py-4">
        <Logo />
      </header>
      <main className="flex-1 container flex items-center justify-center py-8">
        <div className="w-full max-w-xl bg-card rounded-3xl border-2 border-border shadow-soft p-8 animate-fade-in-up">
          <h1 className="text-3xl font-extrabold text-center">
            {mode === "login" ? "¡Hola de nuevo!" : "Crea tu cuenta"}
          </h1>
          <p className="text-center text-muted-foreground mt-1 text-sm">
            SaberPlay · Inglés grado 9°
          </p>

          {mode === "register" && (
            <div className="mt-6">
              <Label className="mb-2 block">Soy</Label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {roles.map((r) => {
                  const active = r.id === selectedRole;
                  return (
                    <button
                      key={r.id}
                      type="button"
                      onClick={() => setSelectedRole(r.id)}
                      className={`flex flex-col items-center gap-1 p-3 rounded-2xl border-2 transition-bounce ${
                        active
                          ? "border-primary bg-primary/10 -translate-y-0.5 shadow-chunky-primary"
                          : "border-border bg-muted/30 hover:border-primary/50"
                      }`}
                    >
                      <r.icon className={`h-5 w-5 ${active ? "text-primary" : "text-muted-foreground"}`} />
                      <span className="text-xs font-bold">{r.label}</span>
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
                  <Label htmlFor="full_name">Nombre completo</Label>
                  <Input id="full_name" value={form.full_name} onChange={update("full_name")}
                    placeholder="María Gómez" required maxLength={100} className="h-12 rounded-xl mt-1" />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <Label htmlFor="grade">Grado</Label>
                    <Input id="grade" value={form.grade} onChange={update("grade")}
                      placeholder="9°" maxLength={20} className="h-12 rounded-xl mt-1" />
                  </div>
                  <div>
                    <Label htmlFor="institution">Institución</Label>
                    <Input id="institution" value={form.institution} onChange={update("institution")}
                      placeholder="Colegio…" maxLength={150} className="h-12 rounded-xl mt-1" />
                  </div>
                </div>
              </>
            )}
            <div>
              <Label htmlFor="email">Correo electrónico</Label>
              <Input id="email" type="email" value={form.email} onChange={update("email")}
                placeholder="tu@correo.com" required maxLength={255} autoComplete="email"
                className="h-12 rounded-xl mt-1" />
            </div>
            <div>
              <Label htmlFor="password">Contraseña</Label>
              <Input id="password" type="password" value={form.password} onChange={update("password")}
                placeholder="••••••••" required minLength={6} maxLength={72}
                autoComplete={mode === "login" ? "current-password" : "new-password"}
                className="h-12 rounded-xl mt-1" />
            </div>

            <Button type="submit" size="lg" className="w-full" disabled={submitting}>
              {submitting ? "Procesando…" : mode === "login" ? "Ingresar" : "Crear cuenta"}
            </Button>
          </form>

          <div className="mt-5 text-center text-sm text-muted-foreground">
            {mode === "login" ? "¿No tienes cuenta? " : "¿Ya tienes cuenta? "}
            <button
              type="button"
              className="text-primary font-bold hover:underline"
              onClick={() => setMode(mode === "login" ? "register" : "login")}
            >
              {mode === "login" ? "Regístrate" : "Inicia sesión"}
            </button>
          </div>
          <div className="mt-3 text-center">
            <Link to="/" className="text-xs text-muted-foreground hover:text-foreground">← Volver al inicio</Link>
          </div>
        </div>
      </main>
    </div>
  );
};

export default Auth;
