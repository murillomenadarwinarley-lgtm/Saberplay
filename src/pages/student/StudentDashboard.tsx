import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { AppShell, NavItem } from "@/components/app/AppShell";
import { Home, Gamepad2, Trophy, Target, Flame, Star, TrendingUp, Users, Zap, BookOpen, ChevronRight, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { XPBar } from "@/components/student/XPBar";
import { Hearts } from "@/components/student/Hearts";
import { StreakBadge } from "@/components/student/StreakBadge";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { useMaterias, useJuegos } from "@/hooks/useData";
import { cn } from "@/lib/utils";
import type { Materia, JuegoGenerado, PreguntaJuego } from "@/lib/types";

const nav: NavItem[] = [
  { to: "/app/student", label: "Inicio", icon: Home },
  { to: "/app/student/play", label: "Jugar", icon: Gamepad2 },
  { to: "/app/student/progress", label: "Progreso", icon: Target },
  { to: "/app/student/rewards", label: "Logros", icon: Trophy },
];

const StudentDashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [selectedMateria, setSelectedMateria] = useState<string | null>(null);
  const [profile, setProfile] = useState<{ full_name?: string; grade?: string }>({});

  const grado = profile.grade || "9°";
  const { data: materias } = useMaterias();
  const { data: juegos } = useJuegos(user?.id);

  useEffect(() => {
    if (!user) return;
    supabase.from("profiles").select("full_name, grade").eq("id", user.id).single().then(({ data }) => {
      if (data) setProfile(data);
    });
  }, [user]);

  const filteredMaterias = materias.filter((m) => m.grado === grado);
  const displayed = selectedMateria
    ? filteredMaterias.filter((m) => m.nombre === selectedMateria)
    : filteredMaterias.slice(0, 4);

  const juegosPendientes = juegos.filter((j) => !j.completado);
  const juegosRecientes = juegos.filter((j) => j.completado).slice(0, 5);

  const totalXp = juegosRecientes.reduce((sum, j) => sum + (j.score || 0) * 15, 0);

  const getMateriaIcon = (nombre: string) => {
    const m = materias.find((m) => m.nombre === nombre);
    return m?.icono || "📚";
  };

  const getMateriaColor = (nombre: string) => {
    const m = materias.find((m) => m.nombre === nombre);
    return m?.color || "#58CC02";
  };

  return (
    <AppShell nav={nav} roleLabel="Estudiante" roleColor="duo" userName={profile.full_name || ""}>
      <div className="flex flex-col lg:flex-row gap-8 animate-fade-in-up">
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h1 className="text-2xl md:text-3xl font-extrabold text-[#1A1A2E]">
                ¡Hola, {profile.full_name?.split(" ")[0] || "Estudiante"}! 👋
              </h1>
              <p className="text-gray-500 text-sm mt-1">Grado {grado} &middot; Sigamos aprendiendo</p>
            </div>
            <Hearts lives={5} />
          </div>

          <XPBar current={totalXp} max={500} level={Math.floor(totalXp / 500) + 1} />

          {juegosPendientes.length > 0 && (
            <div className="mt-6 bg-gradient-to-r from-[#58CC02] to-[#89E219] rounded-3xl p-6 shadow-[0_6px_0_0_#3F9E00]">
              <div className="flex items-center justify-between text-white">
                <div>
                  <div className="text-sm opacity-90 font-bold">JUEGOS PENDIENTES</div>
                  <div className="text-xl font-extrabold mt-1">{juegosPendientes.length} juego{juegosPendientes.length !== 1 ? "s" : ""} por completar</div>
                  <p className="text-sm opacity-80 mt-1">
                    {juegosPendientes[0]?.actividad?.materia?.nombre || "Varios"} &middot;{" "}
                    {juegosPendientes[0]?.actividad?.titulo || ""}
                  </p>
                </div>
                <Button
                  onClick={() => navigate(`/app/student/play?juego=${juegosPendientes[0].id}`)}
                  className="bg-white text-[#58CC02] font-extrabold px-6 py-5 shadow-[0_4px_0_0_#3F9E00] hover:bg-gray-100 active:translate-y-1 active:shadow-none transition-all rounded-xl"
                >
                  <Zap className="h-5 w-5 mr-1" /> Jugar ahora
                </Button>
              </div>
            </div>
          )}

          <div className="mt-8">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-extrabold text-[#1A1A2E]">Mis materias</h2>
              <div className="flex gap-2 overflow-x-auto pb-2">
                <button
                  onClick={() => setSelectedMateria(null)}
                  className={cn(
                    "px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all border-2",
                    !selectedMateria ? "bg-[#58CC02] text-white border-[#58CC02]" : "border-gray-200 text-gray-500 hover:border-[#58CC02]",
                  )}
                >
                  Todas
                </button>
                {Array.from(new Set(filteredMaterias.map((m) => m.nombre))).slice(0, 6).map((name) => (
                  <button
                    key={name}
                    onClick={() => setSelectedMateria(selectedMateria === name ? null : name)}
                    className={cn(
                      "px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all border-2",
                      selectedMateria === name ? "bg-[#58CC02] text-white border-[#58CC02]" : "border-gray-200 text-gray-500 hover:border-[#58CC02]",
                    )}
                  >
                    {getMateriaIcon(name)} {name}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              {displayed.map((materia) => {
                const materiaJuegos = juegos.filter((j) => j.actividad?.materia?.nombre === materia.nombre);
                const completados = materiaJuegos.filter((j) => j.completado).length;
                const total = Math.max(materiaJuegos.length, materia.dba_codes.length);
                const progress = total > 0 ? Math.round((completados / total) * 100) : 0;

                return (
                  <div
                    key={materia.id}
                    className="bg-white rounded-3xl p-5 border-2 border-gray-100 shadow-[0_2px_12px_rgba(0,0,0,0.06)] hover:-translate-y-1 hover:shadow-[0_6px_20px_rgba(0,0,0,0.1)] transition-all duration-300 cursor-pointer"
                    onClick={() => navigate(`/app/student/materia/${materia.id}`)}
                  >
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex items-center gap-3">
                        <div className="text-3xl">{materia.icono}</div>
                        <div>
                          <h3 className="font-extrabold text-lg text-[#1A1A2E]">{materia.nombre}</h3>
                          <p className="text-xs text-gray-400">{materia.grado} &middot; {materia.dba_codes.length} DBA</p>
                        </div>
                      </div>
                      <ChevronRight className="h-5 w-5 text-gray-300" />
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="flex-1">
                        <div className="h-2.5 bg-gray-200 rounded-full overflow-hidden">
                          <div className="h-full rounded-full transition-all" style={{ width: `${progress}%`, backgroundColor: materia.color }} />
                        </div>
                      </div>
                      <span className="text-sm font-bold" style={{ color: materia.color }}>{progress}%</span>
                    </div>
                    <div className="flex items-center gap-3 mt-3 text-xs text-gray-500">
                      <span>{completados}/{total} completados</span>
                      {materiaJuegos.filter((j) => !j.completado).length > 0 && (
                        <span className="text-[#FF4B4B] font-bold">
                          {materiaJuegos.filter((j) => !j.completado).length} pendiente{materiaJuegos.filter((j) => !j.completado).length !== 1 ? "s" : ""}
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {juegosRecientes.length > 0 && (
            <div className="mt-8">
              <h2 className="text-xl font-extrabold text-[#1A1A2E] mb-4">Actividad reciente</h2>
              <div className="space-y-2">
                {juegosRecientes.map((j) => (
                  <div key={j.id} className="bg-white rounded-2xl p-4 border-2 border-gray-100 flex items-center gap-4">
                    <span className="text-2xl">{getMateriaIcon(j.actividad?.materia?.nombre || "")}</span>
                    <div className="flex-1 min-w-0">
                      <div className="font-bold text-sm text-[#1A1A2E] truncate">{j.actividad?.titulo || "Juego"}</div>
                      <div className="text-xs text-gray-400">
                        {j.tipo} &middot; {j.score}/{j.total} &middot; {j.tiempo_segundos ? `${Math.round(j.tiempo_segundos / 60)} min` : ""}
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-sm font-extrabold" style={{
                        color: j.total > 0 && (j.score || 0) / j.total >= 0.7 ? "#58CC02" :
                               j.total > 0 && (j.score || 0) / j.total >= 0.4 ? "#FFC800" : "#FF4B4B"
                      }}>
                        {j.total > 0 ? Math.round(((j.score || 0) / j.total) * 100) : 0}%
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <aside className="lg:w-80 shrink-0 space-y-4">
          <div className="bg-white rounded-3xl border-2 border-gray-100 shadow-[0_2px_12px_rgba(0,0,0,0.06)] p-5">
            <h3 className="font-extrabold text-sm text-gray-400 uppercase tracking-wider mb-4">Estadísticas</h3>
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-xl bg-[#E5F5D6] flex items-center justify-center">
                  <Flame className="h-5 w-5 text-[#FF4B4B]" />
                </div>
                <div>
                  <div className="text-xs text-gray-500 font-bold">Racha actual</div>
                  <div className="font-extrabold text-lg text-[#1A1A2E]">7 días</div>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-xl bg-[#FFF4CC] flex items-center justify-center">
                  <Star className="h-5 w-5 text-[#FFC800]" />
                </div>
                <div>
                  <div className="text-xs text-gray-500 font-bold">Estrellas</div>
                  <div className="font-extrabold text-lg text-[#1A1A2E]">{totalXp}</div>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-xl bg-[#D4F0FD] flex items-center justify-center">
                  <TrendingUp className="h-5 w-5 text-[#1CB0F6]" />
                </div>
                <div>
                  <div className="text-xs text-gray-500 font-bold">Juegos completados</div>
                  <div className="font-extrabold text-lg text-[#1A1A2E]">{juegosRecientes.length}</div>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-xl bg-[#FFD6D6] flex items-center justify-center">
                  <Users className="h-5 w-5 text-[#FF4B4B]" />
                </div>
                <div>
                  <div className="text-xs text-gray-500 font-bold">Liga</div>
                  <div className="font-extrabold text-lg text-[#1A1A2E]">Bronce III</div>
                </div>
              </div>
            </div>
          </div>

          {juegosPendientes.length > 0 && (
            <div className="bg-gradient-to-br from-[#FFC800] to-[#FFD633] rounded-3xl p-5 shadow-[0_4px_0_0_#D4A300]">
              <h3 className="font-extrabold text-sm text-[#3C3C3C] uppercase tracking-wider">Tareas pendientes</h3>
              <div className="mt-3 space-y-2">
                {juegosPendientes.slice(0, 3).map((j) => (
                  <button
                    key={j.id}
                    onClick={() => navigate(`/app/student/play?juego=${j.id}`)}
                    className="w-full text-left flex items-center gap-2 bg-white/80 rounded-xl px-3 py-2 text-sm font-bold hover:bg-white transition-colors"
                  >
                    <span>{getMateriaIcon(j.actividad?.materia?.nombre || "")}</span>
                    <span className="flex-1 truncate text-[#3C3C3C]">{j.actividad?.titulo || "Juego"}</span>
                    <Zap className="h-4 w-4 text-[#FFC800]" />
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="bg-gradient-to-br from-[#1CB0F6] to-[#0D8EC4] rounded-3xl p-5 shadow-[0_4px_0_0_#0D8EC4] text-white">
            <BookOpen className="h-6 w-6 mb-2 opacity-80" />
            <h3 className="font-extrabold text-sm opacity-90 uppercase tracking-wider">Diagnóstico</h3>
            <p className="font-bold mt-2 text-sm leading-relaxed">
              ¿No sabes por dónde empezar? Toma el test de diagnóstico.
            </p>
            <Button
              onClick={() => navigate("/app/student/diagnostico")}
              variant="secondary"
              size="sm"
              className="mt-3 bg-white text-[#1CB0F6] font-extrabold hover:bg-gray-100 shadow-[0_3px_0_0_#0D8EC4] active:translate-y-1 active:shadow-none transition-all"
            >
              Iniciar diagnóstico
            </Button>
          </div>
        </aside>
      </div>
    </AppShell>
  );
};

export default StudentDashboard;
