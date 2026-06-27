import { useEffect, useState } from "react";
import { AppShell, NavItem } from "@/components/app/AppShell";
import { cn } from "@/lib/utils";
import { Home, Building2, Users, BookOpen, Settings, Loader2 } from "lucide-react";
import { Progress } from "@/components/ui/progress";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";

const nav: NavItem[] = [
  { to: "/app/admin", label: "Inicio", icon: Home },
  { to: "/app/admin/institutions", label: "Instituciones", icon: Building2 },
  { to: "/app/admin/users", label: "Usuarios", icon: Users },
  { to: "/app/admin/curriculum", label: "Currículo (DBA)", icon: BookOpen },
  { to: "/app/admin/settings", label: "Ajustes", icon: Settings },
];

interface AdminStats {
  estudiantes: number;
  docentes: number;
  cursos: number;
}

const AdminDashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState<AdminStats>({ estudiantes: 0, docentes: 0, cursos: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      const [estudiantes, docentes, cursos] = await Promise.all([
        supabase.from("user_roles").select("id", { count: "exact", head: true }).eq("role", "student"),
        supabase.from("user_roles").select("id", { count: "exact", head: true }).eq("role", "teacher"),
        supabase.from("cursos").select("id", { count: "exact", head: true }),
      ]);
      setStats({
        estudiantes: estudiantes.count ?? 0,
        docentes: docentes.count ?? 0,
        cursos: cursos.count ?? 0,
      });
      setLoading(false);
    })();
  }, []);

  return (
    <AppShell nav={nav} roleLabel="Coordinador" roleColor="info" userName={user?.user_metadata?.full_name || "Admin"}>
      <div className="space-y-8 animate-fade-in-up">
        <div>
          <h1 className="text-3xl md:text-4xl font-extrabold">Panel institucional</h1>
          <p className="text-muted-foreground mt-1">Bienvenido, {user?.user_metadata?.full_name || "Coordinador"}</p>
        </div>

        {loading ? (
          <div className="py-12 text-center"><Loader2 className="h-8 w-8 animate-spin mx-auto text-primary" /></div>
        ) : (
          <>
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {[
                { label: "Estudiantes", v: String(stats.estudiantes), color: "primary", emoji: "🎓" },
                { label: "Docentes", v: String(stats.docentes), color: "accent", emoji: "👩‍🏫" },
                { label: "Cursos activos", v: String(stats.cursos), color: "secondary", emoji: "📚" },
                { label: "DBA cubiertos", v: "—", color: "info", emoji: "✅" },
              ].map((s) => (
                <div key={s.label} className="bg-card rounded-3xl p-5 border-2 border-border shadow-chunky">
                  <div className="text-3xl">{s.emoji}</div>
                  <div className={cn(
                    "text-3xl font-extrabold mt-2",
                    s.color === "primary" && "text-primary",
                    s.color === "accent" && "text-accent",
                    s.color === "secondary" && "text-secondary",
                    s.color === "info" && "text-info",
                  )}>{s.v}</div>
                  <div className="text-xs text-muted-foreground font-semibold">{s.label}</div>
                </div>
              ))}
            </div>

            <section className="grid md:grid-cols-2 gap-5">
              <div className="bg-gradient-hero rounded-3xl p-6 text-primary-foreground shadow-soft">
                <h3 className="font-extrabold text-lg">Total estudiantes</h3>
                <div className="text-5xl font-extrabold mt-2">{stats.estudiantes}</div>
                <p className="text-sm opacity-90 mt-1">registrados en la plataforma</p>
              </div>
              <div className="bg-gradient-sun rounded-3xl p-6 text-secondary-foreground shadow-soft">
                <h3 className="font-extrabold text-lg">Total docentes</h3>
                <div className="text-5xl font-extrabold mt-2">{stats.docentes}</div>
                <p className="text-sm opacity-90 mt-1">docentes activos</p>
              </div>
            </section>
          </>
        )}
      </div>
    </AppShell>
  );
};

export default AdminDashboard;
