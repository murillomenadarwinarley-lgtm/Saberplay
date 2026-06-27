import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Logo } from "@/components/Logo";
import { GraduationCap, Users, Heart, Building2, Sparkles, KeyRound } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useAuth, roleHomePath, AppRole } from "@/hooks/useAuth";

const roles: { id: AppRole; label: string; icon: typeof GraduationCap }[] = [
  { id: "student", label: "Estudiante", icon: GraduationCap },
  { id: "teacher", label: "Docente", icon: Users },
  { id: "parent", label: "Acudiente", icon: Heart },
  { id: "admin", label: "Coordinador", icon: Building2 },
];

const grades = ["0°", "1°", "2°", "3°", "4°", "5°", "6°", "7°", "8°", "9°", "10°", "11°"];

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
  child_grade: z.string().trim().max(20).optional(),
  subjects: z.array(z.string()).optional(),
});

const youngGrades = ["0°", "1°", "2°"];

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL;

const Auth = () => {
  const navigate = useNavigate();
  const { user, role, loading } = useAuth();
  const [mode, setMode] = useState<"login" | "register">("login");
  const [loginMode, setLoginMode] = useState<"email" | "pin">("email");
  const [selectedRole, setSelectedRole] = useState<AppRole>("student");
  const [submitting, setSubmitting] = useState(false);
  const [generatedPin, setGeneratedPin] = useState<string | null>(null);
  const [form, setForm] = useState({
    email: "",
    password: "",
    full_name: "",
    grade: "3°",
    institution: "",
    child_name: "",
    child_grade: "3°",
  });
  const [subjects, setSubjects] = useState<string[]>([]);
  const [pinForm, setPinForm] = useState({ full_name: "", pin: "" });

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

  const isYoungStudent = selectedRole === "student" && youngGrades.includes(form.grade);

  const generatePin = () => {
    const pin = String(Math.floor(1000 + Math.random() * 9000));
    setGeneratedPin(pin);
    return pin;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);

    try {
      if (mode === "login") {
        if (loginMode === "email") {
          const parsed = loginSchema.safeParse(form);
          if (!parsed.success) { toast.error(parsed.error.issues[0].message); setSubmitting(false); return; }
          const { error } = await supabase.auth.signInWithPassword({
            email: parsed.data.email,
            password: parsed.data.password,
          });
          if (error) {
            toast.error(error.message === "Invalid login credentials"
              ? "Correo o contraseña incorrectos" : error.message);
            setSubmitting(false); return;
          }
          toast.success("¡Bienvenido de nuevo!");
        } else {
          if (!pinForm.full_name.trim() || !pinForm.pin.trim()) {
            toast.error("Completa todos los campos"); setSubmitting(false); return;
          }
          const { data, error } = await supabase.functions.invoke("login-with-pin", {
            body: { full_name: pinForm.full_name.trim(), pin: pinForm.pin.trim() },
          });
          if (error || data?.error) {
            toast.error(data?.error || "Error al iniciar sesión con PIN");
            setSubmitting(false); return;
          }
          await supabase.auth.setSession({
            access_token: data.access_token,
            refresh_token: data.refresh_token,
          });
          toast.success("¡Bienvenido!");
        }
      } else {
        if (isYoungStudent) {
          const pin = generatePin();
          const { data, error } = await supabase.functions.invoke("create-pin-student", {
            body: {
              full_name: form.full_name.trim(),
              grade: form.grade,
              institution: form.institution,
              pin,
              created_by: user?.id || "anon",
            },
          });
          if (error || data?.error) {
            toast.error(data?.error || "Error al crear cuenta");
            setSubmitting(false); return;
          }
          toast.success(`Cuenta creada. PIN: ${pin} — ¡Guárdalo!`);
          setGeneratedPin(pin);
          setSubmitting(false); return;
        }

        const payload = { ...form, full_name: form.full_name, subjects };
        const parsed = registerSchema.safeParse(payload);
        if (!parsed.success) { toast.error(parsed.error.issues[0].message); setSubmitting(false); return; }

        const signupData: Record<string, unknown> = {
          full_name: parsed.data.full_name,
          grade: parsed.data.grade,
          institution: parsed.data.institution,
          role: selectedRole,
        };

        if (selectedRole === "parent") {
          signupData.child_name = parsed.data.child_name;
          signupData.child_grade = parsed.data.child_grade;
        }

        if (selectedRole === "teacher") {
          signupData.subjects = parsed.data.subjects;
        }

        const { error } = await supabase.auth.signUp({
          email: parsed.data.email,
          password: parsed.data.password,
          options: {
            emailRedirectTo: `${window.location.origin}/auth`,
            data: signupData,
          },
        });
        if (error) {
          toast.error(error.message.includes("already registered")
            ? "Este correo ya está registrado." : error.message);
          setSubmitting(false); return;
        }
        toast.success("¡Cuenta creada! Revisa tu correo para verificar la cuenta.");
      }
    } finally {
      setSubmitting(false);
    }
  };

  const switchMode = () => {
    setMode(mode === "login" ? "register" : "login");
    setGeneratedPin(null);
  };

  const updatePinForm = (k: keyof typeof pinForm) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setPinForm((f) => ({ ...f, [k]: e.target.value }));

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
            {mode === "login"
              ? (loginMode === "email" ? "Ingresa a tu cuenta de SaberPlay" : "Entra con tu nombre y PIN")
              : "Únete a la plataforma educativa gamificada"}
          </p>

          {mode === "login" && (
            <div className="mt-4 flex justify-center gap-2">
              <button
                type="button"
                onClick={() => setLoginMode("email")}
                className={`text-xs font-bold px-4 py-2 rounded-full border-2 transition-all ${
                  loginMode === "email"
                    ? "border-[#58CC02] bg-[#E5F5D6] text-[#3F9E00]"
                    : "border-gray-200 text-gray-400 hover:border-[#58CC02]"
                }`}
              >
                Correo y contraseña
              </button>
              <button
                type="button"
                onClick={() => setLoginMode("pin")}
                className={`text-xs font-bold px-4 py-2 rounded-full border-2 transition-all ${
                  loginMode === "pin"
                    ? "border-[#58CC02] bg-[#E5F5D6] text-[#3F9E00]"
                    : "border-gray-200 text-gray-400 hover:border-[#58CC02]"
                }`}
              >
                <KeyRound className="inline h-3 w-3 mr-1" />PIN
              </button>
            </div>
          )}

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
                      onClick={() => { setSelectedRole(r.id); setGeneratedPin(null); }}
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
                {!generatedPin && (
                  <div>
                    <Label htmlFor="full_name" className="text-sm font-bold text-gray-500">
                      {isYoungStudent ? "Nombre del estudiante" : "Nombre completo"}
                    </Label>
                    <Input id="full_name" value={form.full_name} onChange={update("full_name")}
                      placeholder="María Gómez" required maxLength={100} className="h-12 rounded-xl mt-1 border-2 border-gray-200" />
                  </div>
                )}

                {!generatedPin && selectedRole === "student" && (
                  <div>
                    <Label htmlFor="grade" className="text-sm font-bold text-gray-500">Grado</Label>
                    <select id="grade" value={form.grade} onChange={update("grade")}
                      className="w-full h-12 rounded-xl border-2 border-gray-200 px-3 font-semibold mt-1">
                      {grades.map((g) => <option key={g} value={g}>{g}</option>)}
                    </select>
                  </div>
                )}

                {!generatedPin && selectedRole === "student" && !isYoungStudent && (
                  <div>
                    <Label htmlFor="institution" className="text-sm font-bold text-gray-500">Institución</Label>
                    <Input id="institution" value={form.institution} onChange={update("institution")}
                      placeholder="Nombre del colegio" maxLength={150} className="h-12 rounded-xl mt-1 border-2 border-gray-200" />
                  </div>
                )}

                {!generatedPin && selectedRole === "student" && isYoungStudent && (
                  <div className="bg-[#FFF4CC] border-2 border-[#FFC800] rounded-2xl p-4 text-sm text-gray-700">
                    <p className="font-bold text-[#FFC800]">Acceso por PIN</p>
                    <p className="mt-1">Los estudiantes de {youngGrades.join(", ")} no usan correo electrónico. El docente genera un PIN de 4 dígitos para que el estudiante acceda.</p>
                  </div>
                )}

                {!generatedPin && selectedRole === "teacher" && (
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

                {!generatedPin && selectedRole === "parent" && (
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <Label htmlFor="child_name" className="text-sm font-bold text-gray-500">Nombre del hijo/a</Label>
                      <Input id="child_name" value={form.child_name} onChange={update("child_name")}
                        placeholder="Nombre del estudiante" maxLength={100} className="h-12 rounded-xl mt-1 border-2 border-gray-200" />
                    </div>
                    <div>
                      <Label htmlFor="child_grade" className="text-sm font-bold text-gray-500">Grado del hijo/a</Label>
                      <select id="child_grade" value={form.child_grade} onChange={update("child_grade")}
                        className="w-full h-12 rounded-xl border-2 border-gray-200 px-3 font-semibold mt-1">
                        {grades.map((g) => <option key={g} value={g}>{g}</option>)}
                      </select>
                    </div>
                  </div>
                )}

                {!generatedPin && selectedRole === "admin" && (
                  <div>
                    <Label htmlFor="institution" className="text-sm font-bold text-gray-500">Institución</Label>
                    <Input id="institution" value={form.institution} onChange={update("institution")}
                      placeholder="Nombre del colegio" maxLength={150} className="h-12 rounded-xl mt-1 border-2 border-gray-200" />
                  </div>
                )}

                {!generatedPin && !isYoungStudent && (
                  <>
                    <div>
                      <Label htmlFor="email" className="text-sm font-bold text-gray-500">
                        {selectedRole === "admin" ? "Correo institucional" : "Correo electrónico"}
                      </Label>
                      <Input id="email" type="email" value={form.email} onChange={update("email")}
                        placeholder={selectedRole === "admin" ? "tus@institucion.edu.co" : "tu@correo.com"}
                        required maxLength={255} autoComplete="email"
                        className="h-12 rounded-xl mt-1 border-2 border-gray-200" />
                    </div>
                    <div>
                      <Label htmlFor="password" className="text-sm font-bold text-gray-500">Contraseña</Label>
                      <Input id="password" type="password" value={form.password} onChange={update("password")}
                        placeholder="••••••••" required minLength={6} maxLength={72}
                        autoComplete="new-password"
                        className="h-12 rounded-xl mt-1 border-2 border-gray-200" />
                    </div>
                  </>
                )}

                {generatedPin && (
                  <div className="bg-[#E5F5D6] border-2 border-[#58CC02] rounded-2xl p-6 text-center">
                    <KeyRound className="h-8 w-8 text-[#58CC02] mx-auto mb-2" />
                    <p className="font-extrabold text-lg text-[#1A1A2E]">PIN generado</p>
                    <p className="text-4xl font-extrabold text-[#58CC02] tracking-widest my-3">{generatedPin}</p>
                    <p className="text-sm text-gray-500">Comparte este PIN con el estudiante. Con él podrá acceder sin correo electrónico.</p>
                    <Button type="button" size="lg"
                      className="mt-4 bg-[#58CC02] hover:bg-[#3F9E00] text-white font-extrabold"
                      onClick={() => { navigator.clipboard.writeText(generatedPin); toast.success("PIN copiado"); }}>
                      Copiar PIN
                    </Button>
                  </div>
                )}
              </>
            )}

            {mode === "login" && loginMode === "email" && (
              <>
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
                    autoComplete="current-password"
                    className="h-12 rounded-xl mt-1 border-2 border-gray-200" />
                </div>
              </>
            )}

            {mode === "login" && loginMode === "pin" && (
              <>
                <div>
                  <Label htmlFor="pin_name" className="text-sm font-bold text-gray-500">Nombre del estudiante</Label>
                  <Input id="pin_name" value={pinForm.full_name} onChange={updatePinForm("full_name")}
                    placeholder="Nombre completo" required maxLength={100}
                    className="h-12 rounded-xl mt-1 border-2 border-gray-200" />
                </div>
                <div>
                  <Label htmlFor="pin" className="text-sm font-bold text-gray-500">PIN de 4 dígitos</Label>
                  <Input id="pin" type="password" value={pinForm.pin} onChange={updatePinForm("pin")}
                    placeholder="••••" required maxLength={4} inputMode="numeric" pattern="[0-9]*"
                    className="h-12 rounded-xl mt-1 border-2 border-gray-200 text-center text-2xl tracking-widest" />
                </div>
              </>
            )}

            {!generatedPin && (
              <Button type="submit" size="lg"
                className="w-full bg-[#58CC02] hover:bg-[#3F9E00] text-white font-extrabold shadow-[0_4px_0_0_#3F9E00] active:translate-y-1 active:shadow-none rounded-xl"
                disabled={submitting}>
                {submitting ? "Procesando…"
                  : mode === "login"
                    ? (loginMode === "email" ? "Ingresar" : "Entrar con PIN")
                    : (isYoungStudent ? "Generar PIN" : "Crear cuenta")}
              </Button>
            )}
          </form>

          {!generatedPin && (
            <div className="mt-5 text-center text-sm text-gray-500">
              {mode === "login" ? "¿No tienes cuenta? " : "¿Ya tienes cuenta? "}
              <button
                type="button"
                className="text-[#58CC02] font-bold hover:underline"
                onClick={switchMode}
              >
                {mode === "login" ? "Regístrate" : "Inicia sesión"}
              </button>
            </div>
          )}

          {generatedPin && (
            <div className="mt-5 text-center text-sm text-gray-500">
              <button
                type="button"
                className="text-[#58CC02] font-bold hover:underline"
                onClick={() => { setGeneratedPin(null); setMode("register"); }}
              >
                Registrar otro estudiante
              </button>
            </div>
          )}

          <div className="mt-3 text-center">
            <Link to="/" className="text-xs text-gray-400 hover:text-gray-600">← Volver al inicio</Link>
          </div>
        </div>
      </main>
    </div>
  );
};

export default Auth;
