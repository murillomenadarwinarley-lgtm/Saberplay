import { AppShell, NavItem } from "@/components/app/AppShell";
import { cn } from "@/lib/utils";
import { Home, Users, FileText, BarChart3, Sparkles, ChevronRight, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { useAuth } from "@/hooks/useAuth";
import { useCursos, useActividades, useEstudiantesCurso } from "@/hooks/useData";
import { useState } from "react";

const nav: NavItem[] = [
  { to: "/app/teacher", label: "Inicio", icon: Home },
  { to: "/app/teacher/students", label: "Estudiantes", icon: Users },
  { to: "/app/teacher/reports", label: "Reportes", icon: BarChart3 },
  { to: "/app/teacher/guides", label: "Guías", icon: FileText },
];

const TeacherDashboard = () => {
  const { user } = useAuth();
  const { data: cursos, loading: loadingCursos } = useCursos(user?.id);
  const [selectedCurso, setSelectedCurso] = useState<string | undefined>();
  const { data: estudiantes, loading: loadingEst } = useEstudiantesCurso(selectedCurso);
  const { data: actividades, loading: loadingAct } = useActividades(user?.id);

  const cursoActual = cursos[0];
  const activeCursoId = selectedCurso || cursoActual?.id;

  return (
    <AppShell nav={nav} roleLabel="Docente" roleColor="accent" userName={user?.user_metadata?.full_name || "Docente"}>
      <div className="space-y-8 animate-fade-in-up">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl md:text-4xl font-extrabold">
              {cursoActual ? `Curso: ${cursoActual.nombre}` : "Panel docente"}
            </h1>
            <p className="text-muted-foreground mt-1">
              {cursos.length > 0 ? `${estudiantes.length} estudiantes` : "Cargando cursos…"}
            </p>
          </div>
          {cursos.length > 1 && (
            <select
              className="h-10 rounded-xl border border-border bg-card px-3 text-sm font-semibold"
              value={activeCursoId || ""}
              onChange={(e) => setSelectedCurso(e.target.value)}
            >
              {cursos.map((c) => (
                <option key={c.id} value={c.id}>{c.nombre}</option>
              ))}
            </select>
          )}
        </div>

        <div className="grid sm:grid-cols-3 gap-4">
          {[
            { label: "Promedio del grupo", value: "—", progress: 0, color: "primary" },
            { label: "DBA dominados", value: "—", progress: 0, color: "accent" },
            { label: "Activos esta semana", value: `${estudiantes.length}`, progress: 100, color: "info" },
          ].map((s) => (
            <div key={s.label} className="bg-card rounded-3xl p-5 border-2 border-border shadow-chunky">
              <div className="text-xs text-muted-foreground font-semibold">{s.label}</div>
              <div className={cn("text-4xl font-extrabold mt-1", s.color === "primary" && "text-primary", s.color === "accent" && "text-accent", s.color === "info" && "text-info")}>{s.value}</div>
              <Progress value={s.progress} className="mt-3 h-2" />
            </div>
          ))}
        </div>

        {actividades.length > 0 && (
          <section className="bg-gradient-sun rounded-3xl p-6 shadow-soft">
            <div className="flex items-start gap-4">
              <Sparkles className="h-8 w-8 text-secondary-foreground shrink-0" />
              <div className="flex-1">
                <h2 className="text-xl font-extrabold text-secondary-foreground">Actividades recientes</h2>
                <ul className="mt-2 space-y-1">
                  {actividades.slice(0, 3).map((a) => (
                    <li key={a.id} className="text-secondary-foreground/90 text-sm">
                      <strong>{a.titulo}</strong> — {a.materia?.nombre || "—"} ({a.dba})
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </section>
        )}

        <section className="bg-card rounded-3xl border-2 border-border shadow-chunky overflow-hidden">
          <div className="p-5 border-b border-border flex items-center justify-between">
            <h2 className="text-xl font-extrabold">Estudiantes</h2>
          </div>
          {loadingEst ? (
            <div className="p-8 text-center"><Loader2 className="h-6 w-6 animate-spin mx-auto text-primary" /></div>
          ) : (
            <ul className="divide-y divide-border">
              {estudiantes.map((s) => (
                <li key={s.id} className="p-4 flex items-center gap-4 hover:bg-muted/40 transition-smooth">
                  <div className="h-10 w-10 rounded-full bg-gradient-hero text-primary-foreground flex items-center justify-center font-extrabold">
                    {s.full_name.charAt(0)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="font-bold truncate">{s.full_name}</div>
                    <div className="text-xs text-muted-foreground">Grado {s.grade}</div>
                  </div>
                  <ChevronRight className="h-4 w-4 text-muted-foreground" />
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </AppShell>
  );
};

export default TeacherDashboard;
