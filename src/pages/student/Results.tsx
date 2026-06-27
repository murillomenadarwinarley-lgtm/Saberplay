import { Link, useLocation } from "react-router-dom";
import { AppShell, NavItem } from "@/components/app/AppShell";
import { Home, Gamepad2, Trophy, Target, TrendingUp, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";

const nav: NavItem[] = [
  { to: "/app/student", label: "Inicio", icon: Home },
  { to: "/app/student/games", label: "Juegos", icon: Gamepad2 },
  { to: "/app/student/progress", label: "Mi progreso", icon: Target },
  { to: "/app/student/rewards", label: "Logros", icon: Trophy },
];

interface BackendResult {
  resultId: string;
  score: number;
  total: number;
  percentage: number;
  byDba: Record<string, { ok: number; total: number; accuracy: number }>;
  strengths: string[];
  weaknesses: string[];
}

const Results = () => {
  const { state } = useLocation() as { state: BackendResult | null };
  const score = state?.score ?? 0;
  const total = state?.total ?? 0;
  const byDba = state?.byDba ?? {};
  const strengths = (state?.strengths ?? []).map((dba) => [dba, byDba[dba] ?? { ok: 0, total: 0, accuracy: 0 }] as const);
  const weaknesses = (state?.weaknesses ?? []).map((dba) => [dba, byDba[dba] ?? { ok: 0, total: 0, accuracy: 0 }] as const);

  return (
    <AppShell nav={nav} roleLabel="Estudiante" roleColor="primary" userName="Sofía R.">
      <div className="max-w-3xl mx-auto animate-fade-in-up space-y-6">
        <div className="bg-gradient-sun rounded-3xl p-8 text-center shadow-soft">
          <div className="text-6xl mb-3">🎉</div>
          <h1 className="text-3xl md:text-4xl font-extrabold text-secondary-foreground">¡Buen trabajo!</h1>
          <div className="text-secondary-foreground/80 mt-2">Obtuviste</div>
          <div className="text-6xl font-extrabold text-secondary-foreground mt-1">{score}/{total}</div>
          <div className="mt-4 inline-flex gap-4 text-sm font-bold text-secondary-foreground">
            <span>+{score * 10} ⭐</span>
            <span>+{score * 5} XP</span>
          </div>
        </div>

        <div className="grid md:grid-cols-2 gap-5">
          <div className="bg-card rounded-3xl p-6 border-2 border-border shadow-chunky">
            <div className="flex items-center gap-2 mb-3">
              <TrendingUp className="h-5 w-5 text-primary" />
              <h2 className="font-extrabold">Tus fortalezas</h2>
            </div>
            {strengths.length === 0 && <p className="text-sm text-muted-foreground">Sigue practicando para construir fortalezas.</p>}
            <ul className="space-y-2">
              {strengths.map(([dba, v]) => (
                <li key={dba} className="flex items-center justify-between bg-primary/10 rounded-xl px-3 py-2 text-sm">
                  <span className="font-semibold">{dba}</span>
                  <span className="text-primary font-bold">{v.ok}/{v.total}</span>
                </li>
              ))}
            </ul>
          </div>
          <div className="bg-card rounded-3xl p-6 border-2 border-border shadow-chunky">
            <div className="flex items-center gap-2 mb-3">
              <AlertCircle className="h-5 w-5 text-accent" />
              <h2 className="font-extrabold">A reforzar</h2>
            </div>
            {weaknesses.length === 0 && <p className="text-sm text-muted-foreground">¡Excelente! Sin debilidades detectadas.</p>}
            <ul className="space-y-2">
              {weaknesses.map(([dba, v]) => (
                <li key={dba} className="flex items-center justify-between bg-accent/10 rounded-xl px-3 py-2 text-sm">
                  <span className="font-semibold">{dba}</span>
                  <span className="text-accent font-bold">{v.ok}/{v.total}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="bg-info/10 border-2 border-info/30 rounded-3xl p-6">
          <h3 className="font-extrabold text-info">📨 Tu docente recibió tu reporte</h3>
          <p className="text-sm text-muted-foreground mt-1">
            Andrea verá una guía personalizada para acompañarte en los DBA que necesitan refuerzo.
          </p>
        </div>

        <div className="flex gap-3 justify-center">
          <Button asChild variant="outline" size="lg"><Link to="/app/student">Volver al inicio</Link></Button>
          <Button asChild size="lg"><Link to="/app/student/play">Otra ronda</Link></Button>
        </div>
      </div>
    </AppShell>
  );
};

export default Results;
