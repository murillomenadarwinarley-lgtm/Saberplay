import { useEffect, useState } from "react";
import { AppShell, NavItem } from "@/components/app/AppShell";
import { Home, BarChart3, Calendar, MessageCircle, Loader2 } from "lucide-react";
import { Progress } from "@/components/ui/progress";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";

const nav: NavItem[] = [
  { to: "/app/parent", label: "Inicio", icon: Home },
  { to: "/app/parent/progress", label: "Progreso", icon: BarChart3 },
  { to: "/app/parent/activity", label: "Actividad", icon: Calendar },
  { to: "/app/parent/messages", label: "Mensajes", icon: MessageCircle },
];

interface ChildInfo {
  id: string;
  full_name: string;
  grade: string;
}

const ParentDashboard = () => {
  const { user } = useAuth();
  const [children, setChildren] = useState<ChildInfo[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user?.id) return;
    supabase
      .from("profiles")
      .select("child_name, child_grade")
      .eq("id", user.id)
      .maybeSingle()
      .then(({ data: profile }) => {
        if (profile?.child_name) {
          setChildren([{
            id: "child",
            full_name: profile.child_name,
            grade: profile.child_grade || "—",
          }]);
        }
        setLoading(false);
      });
  }, [user?.id]);

  const child = children[0];

  return (
    <AppShell nav={nav} roleLabel="Acudiente" roleColor="secondary" userName={user?.user_metadata?.full_name || "Acudiente"}>
      <div className="space-y-8 animate-fade-in-up">
        {loading ? (
          <div className="py-20 text-center"><Loader2 className="h-8 w-8 animate-spin mx-auto text-primary" /></div>
        ) : !child ? (
          <div className="py-20 text-center text-muted-foreground">
            <p>No hay estudiantes vinculados a esta cuenta.</p>
            <p className="text-sm mt-2">Contacta al docente para vincular a tu hijo.</p>
          </div>
        ) : (
          <>
            <div>
              <h1 className="text-3xl md:text-4xl font-extrabold">Hola, {user?.user_metadata?.full_name || "Acudiente"}</h1>
              <p className="text-muted-foreground mt-1">Así va {child.full_name} esta semana</p>
            </div>

            <div className="bg-gradient-hero rounded-3xl p-7 text-primary-foreground shadow-soft">
              <div className="flex items-center gap-4">
                <div className="h-16 w-16 rounded-full bg-primary-foreground/20 flex items-center justify-center text-3xl font-extrabold">
                  {child.full_name.charAt(0)}
                </div>
                <div className="flex-1">
                  <div className="text-sm opacity-90">{child.full_name} · {child.grade}</div>
                  <div className="text-2xl font-extrabold">¡Sigue practicando!</div>
                </div>
                <div className="text-right">
                  <div className="text-xs opacity-80">Promedio</div>
                  <div className="text-3xl font-extrabold">—%</div>
                </div>
              </div>
            </div>

            <div className="grid sm:grid-cols-3 gap-4">
              <div className="bg-card rounded-3xl p-5 border-2 border-border shadow-chunky">
                <div className="text-3xl">🔥</div>
                <div className="text-2xl font-extrabold mt-1">0 días</div>
                <div className="text-xs text-muted-foreground">Racha de aprendizaje</div>
              </div>
              <div className="bg-card rounded-3xl p-5 border-2 border-border shadow-chunky">
                <div className="text-3xl">⏱️</div>
                <div className="text-2xl font-extrabold mt-1">0 h</div>
                <div className="text-xs text-muted-foreground">Esta semana</div>
              </div>
              <div className="bg-card rounded-3xl p-5 border-2 border-border shadow-chunky">
                <div className="text-3xl">🏆</div>
                <div className="text-2xl font-extrabold mt-1">0</div>
                <div className="text-xs text-muted-foreground">Logros nuevos</div>
              </div>
            </div>

            <section className="bg-card rounded-3xl p-6 border-2 border-border shadow-chunky">
              <h2 className="text-xl font-extrabold mb-4">Avance por materia</h2>
              <p className="text-sm text-muted-foreground">Los datos de progreso se mostrarán cuando el estudiante complete actividades.</p>
            </section>

            <section className="bg-info/10 border-2 border-info/30 rounded-3xl p-6">
              <h3 className="font-extrabold text-info">📌 Progreso de {child.full_name}</h3>
              <p className="text-sm text-muted-foreground mt-1">
                Los reportes detallados estarán disponibles cuando el docente asigne actividades.
              </p>
            </section>
          </>
        )}
      </div>
    </AppShell>
  );
};

export default ParentDashboard;
