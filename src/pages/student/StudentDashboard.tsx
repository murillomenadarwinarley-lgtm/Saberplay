import { Link } from "react-router-dom";
import { AppShell, NavItem } from "@/components/app/AppShell";
import { cn } from "@/lib/utils";
import { Home, Gamepad2, Trophy, BookOpen, Target } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";

const nav: NavItem[] = [
  { to: "/app/student", label: "Inicio", icon: Home },
  { to: "/app/student/games", label: "Juegos", icon: Gamepad2 },
  { to: "/app/student/progress", label: "Mi progreso", icon: Target },
  { to: "/app/student/rewards", label: "Logros", icon: Trophy },
];

const subjects = [
  { name: "Reading & Listening", grade: "9°", progress: 68, color: "primary", emoji: "📖", dba: 3, dbaTotal: 4 },
  { name: "Speaking", grade: "9°", progress: 45, color: "accent", emoji: "🗣️", dba: 2, dbaTotal: 4 },
  { name: "Writing", grade: "9°", progress: 22, color: "secondary", emoji: "✍️", dba: 1, dbaTotal: 3 },
];

const StudentDashboard = () => (
  <AppShell nav={nav} roleLabel="Estudiante" roleColor="primary" userName="Sofía R.">
    <div className="space-y-8 animate-fade-in-up">
      <div className="bg-gradient-hero rounded-3xl p-8 text-primary-foreground shadow-soft relative overflow-hidden">
        <div className="relative z-10">
          <div className="text-sm opacity-90 font-semibold">Hi, Sofía! 👋</div>
          <h1 className="text-3xl md:text-4xl font-extrabold mt-1">Keep your English learning streak · 9°</h1>
          <div className="mt-5 flex flex-wrap gap-6">
            <div>
              <div className="text-xs opacity-80">Racha</div>
              <div className="text-3xl font-extrabold">🔥 7</div>
            </div>
            <div>
              <div className="text-xs opacity-80">Nivel</div>
              <div className="text-3xl font-extrabold">12</div>
            </div>
            <div>
              <div className="text-xs opacity-80">Estrellas</div>
              <div className="text-3xl font-extrabold">⭐ 248</div>
            </div>
          </div>
          <Button asChild variant="secondary" size="lg" className="mt-6">
            <Link to="/app/student/play"><Gamepad2 className="h-5 w-5" /> Jugar ahora</Link>
          </Button>
        </div>
      </div>

      <section>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-extrabold">Tus habilidades de inglés (9°)</h2>
          <Link to="/app/student/games" className="text-sm font-bold text-primary hover:underline">Ver todas</Link>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {subjects.map((s) => (
            <div key={s.name} className="bg-card rounded-3xl p-5 border-2 border-border shadow-chunky hover:-translate-y-1 transition-bounce">
              <div className="flex items-start justify-between">
                <div className="text-4xl">{s.emoji}</div>
                  <span className={cn(
                    "text-xs font-bold px-2 py-1 rounded-full",
                    s.color === "primary" && "bg-primary/15 text-primary",
                    s.color === "accent" && "bg-accent/15 text-accent",
                    s.color === "secondary" && "bg-secondary/15 text-secondary",
                    s.color === "info" && "bg-info/15 text-info",
                  )}>{s.grade}</span>
              </div>
              <h3 className="font-extrabold mt-3">{s.name}</h3>
              <div className="text-xs text-muted-foreground mt-1">{s.dba}/{s.dbaTotal} DBA dominated</div>
              <Progress value={s.progress} className="mt-3 h-2.5" />
              <Button asChild variant="outline" size="sm" className="w-full mt-4">
                <Link to="/app/student/play">Continuar</Link>
              </Button>
            </div>
          ))}
        </div>
      </section>

      <section className="bg-card rounded-3xl p-6 border-2 border-border shadow-chunky">
        <div className="flex items-center gap-3 mb-3">
          <BookOpen className="h-5 w-5 text-info" />
          <h2 className="text-xl font-extrabold">Recomendado por tu docente</h2>
        </div>
        <p className="text-sm text-muted-foreground mb-4">
          Tu profe Andrea te sugiere reforzar <strong className="text-foreground">"Past simple — describing past actions"</strong> (DBA 4 · Inglés 9°).
        </p>
        <Button asChild variant="accent">
          <Link to="/app/student/play">Empezar refuerzo</Link>
        </Button>
      </section>
    </div>
  </AppShell>
);

export default StudentDashboard;
