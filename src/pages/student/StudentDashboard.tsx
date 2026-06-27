import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { AppShell, NavItem } from "@/components/app/AppShell";
import { Home, Gamepad2, Trophy, Target, Zap, BookOpen, Loader2, ChevronRight, Sparkles, Heart } from "lucide-react";
import { Button } from "@/components/ui/button";
import { XPBar } from "@/components/student/XPBar";
import { StreakBadge } from "@/components/student/StreakBadge";
import { LessonMap } from "@/components/student/LessonMap";
import { StreakCalendar } from "@/components/student/StreakCalendar";
import { LeagueCard } from "@/components/student/LeagueCard";
import { DailyChallenges } from "@/components/student/DailyChallenges";
import { ProfileSection } from "@/components/student/ProfileSection";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { useMaterias, useJuegos } from "@/hooks/useData";
import { cn } from "@/lib/utils";
import mascot from "@/assets/mascot-jaguar.png";
import type { Materia, JuegoGenerado } from "@/lib/types";

const nav: NavItem[] = [
  { to: "/app/student", label: "Inicio", icon: Home },
  { to: "/app/student/play", label: "Jugar", icon: Gamepad2 },
  { to: "/app/student/progress", label: "Progreso", icon: Target },
  { to: "/app/student/rewards", label: "Logros", icon: Trophy },
];

interface StudentProfile {
  full_name: string;
  grade: string;
  xp: number;
  level: number;
  streak_days: number;
  league_tier: string;
  league_division: number;
  hearts: number;
  max_hearts: number;
  total_games_done: number;
  total_xp_earned: number;
}

const SubjectPath = ({ materia, juegos, onPlay }: { materia: Materia; juegos: JuegoGenerado[]; onPlay: (juegoId: string) => void }) => {
  const materiaJuegos = juegos.filter((j) => j.actividad?.materia?.nombre === materia.nombre);
  const completados = materiaJuegos.filter((j) => j.completado);
  const pendientes = materiaJuegos.filter((j) => !j.completado);
  const total = Math.max(materiaJuegos.length, materia.dba_codes.length);
  const progress = total > 0 ? Math.round((completados.length / total) * 100) : 0;

  return (
    <div className="bg-white rounded-3xl border-2 border-gray-100 shadow-[0_2px_12px_rgba(0,0,0,0.06)] p-5 hover:shadow-[0_6px_20px_rgba(0,0,0,0.1)] transition-all">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-3">
          <div className="text-3xl">{materia.icono}</div>
          <div>
            <h3 className="font-extrabold text-lg text-[#1A1A2E]">{materia.nombre}</h3>
            <p className="text-xs text-gray-400">{materia.grado} &middot; {materia.dba_codes.length} DBA</p>
          </div>
        </div>
      </div>
      <div className="flex items-center gap-3 mb-3">
        <div className="flex-1">
          <div className="h-3 bg-gray-200 rounded-full overflow-hidden">
            <div className="h-full rounded-full transition-all duration-1000" style={{ width: `${progress}%`, backgroundColor: materia.color }} />
          </div>
        </div>
        <span className="text-sm font-bold" style={{ color: materia.color }}>{progress}%</span>
      </div>
      <div className="flex items-center gap-2">
        {pendientes.length > 0 ? (
          <Button onClick={() => onPlay(pendientes[0].id)}
            className="bg-[#58CC02] hover:bg-[#3F9E00] text-white font-extrabold text-xs px-4 py-2 rounded-xl shadow-[0_3px_0_0_#3F9E00] active:translate-y-1 active:shadow-none transition-all flex-1">
            <Zap className="h-4 w-4 mr-1" /> Continuar
          </Button>
        ) : completados.length > 0 ? (
          <div className="flex-1 text-center text-sm font-bold text-[#58CC02]">
            <CheckIcon /> Completado
          </div>
        ) : (
          <Button onClick={() => onPlay("")}
            className="bg-[#1CB0F6] hover:bg-[#0D8EC4] text-white font-extrabold text-xs px-4 py-2 rounded-xl shadow-[0_3px_0_0_#0D8EC4] active:translate-y-1 active:shadow-none transition-all flex-1">
            <Sparkles className="h-4 w-4 mr-1" /> Empezar
          </Button>
        )}
        <div className="text-xs text-gray-400 font-bold">{completados.length}/{total}</div>
      </div>
    </div>
  );
};

const CheckIcon = () => (
  <svg className="h-4 w-4 inline mr-1" viewBox="0 0 24 24" fill="none">
    <circle cx="12" cy="12" r="10" fill="#58CC02" />
    <path d="M8 12l3 3 5-5" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const StudentDashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [section, setSection] = useState<"inicio" | "mapa" | "perfil">("inicio");
  const [profile, setProfile] = useState<StudentProfile | null>(null);
  const [selectedMateria, setSelectedMateria] = useState<string | null>(null);

  const grado = profile?.grade || "9°";
  const { data: materias, loading: loadingMaterias } = useMaterias();
  const { data: juegos, loading: loadingJuegos } = useJuegos(user?.id);

  useEffect(() => {
    if (!user) return;
    supabase.from("profiles").select("*").eq("id", user.id).single().then(({ data }) => {
      if (data) setProfile(data as unknown as StudentProfile);
    });
  }, [user]);

  const filteredMaterias = materias.filter((m) => m.grado === grado);
  const displayedMaterias = selectedMateria
    ? filteredMaterias.filter((m) => m.nombre === selectedMateria)
    : filteredMaterias;

  const juegosPendientes = juegos.filter((j) => !j.completado);
  const juegosRecientes = juegos.filter((j) => j.completado).slice(0, 5);

  const xpCurrent = profile?.xp ?? 0;
  const xpForNextLevel = (profile?.level ?? 1) * 500;
  const xpInLevel = xpCurrent % xpForNextLevel;
  const currentLevel = profile?.level ?? 1;

  const totalXp = juegosRecientes.reduce((sum, j) => sum + (j.score || 0) * 15, 0);

  const getMateriaIcon = (nombre: string) => {
    const m = materias.find((m) => m.nombre === nombre);
    return m?.icono || "📚";
  };

  const getMateriaColor = (nombre: string) => {
    const m = materias.find((m) => m.nombre === nombre);
    return m?.color || "#58CC02";
  };

  const handlePlay = (juegoId: string) => {
    if (!juegoId && juegosPendientes.length > 0) {
      navigate(`/app/student/play?juego=${juegosPendientes[0].id}`);
    } else if (juegoId) {
      navigate(`/app/student/play?juego=${juegoId}`);
    } else {
      navigate("/app/student/play");
    }
  };

  const loading = loadingMaterias || loadingJuegos;

  return (
    <AppShell nav={nav} roleLabel="Estudiante" roleColor="duo" userName={profile?.full_name || ""}>
      <div className="animate-fade-in-up">

        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSection("inicio")}
              className={cn(
                "px-4 py-2 rounded-full text-sm font-extrabold transition-all border-2",
                section === "inicio" ? "bg-[#58CC02] text-white border-[#58CC02]" : "border-gray-200 text-gray-500 hover:border-[#58CC02]"
              )}>
              Inicio
            </button>
            <button
              onClick={() => setSection("mapa")}
              className={cn(
                "px-4 py-2 rounded-full text-sm font-extrabold transition-all border-2",
                section === "mapa" ? "bg-[#58CC02] text-white border-[#58CC02]" : "border-gray-200 text-gray-500 hover:border-[#58CC02]"
              )}>
              Mapa
            </button>
            <button
              onClick={() => setSection("perfil")}
              className={cn(
                "px-4 py-2 rounded-full text-sm font-extrabold transition-all border-2",
                section === "perfil" ? "bg-[#58CC02] text-white border-[#58CC02]" : "border-gray-200 text-gray-500 hover:border-[#58CC02]"
              )}>
              Perfil
            </button>
          </div>
        </div>

        {section === "inicio" && (
          <div className="flex flex-col lg:flex-row gap-6">
            <div className="flex-1 min-w-0 space-y-6">

              <div className="bg-gradient-to-br from-[#58CC02] to-[#89E219] rounded-3xl p-6 shadow-[0_6px_0_0_#3F9E00] text-white">
                <div className="flex items-center justify-between">
                  <div>
                    <h1 className="text-2xl md:text-3xl font-extrabold">
                      ¡Hola, {profile?.full_name?.split(" ")[0] || "Estudiante"}!
                    </h1>
                    <p className="text-sm opacity-90 mt-1">Grado {grado} &middot; {profile?.streak_days ?? 0} días de racha</p>
                    <div className="flex items-center gap-3 mt-3">
                      <div className="flex items-center gap-1 bg-white/20 rounded-full px-3 py-1.5 text-xs font-bold">
                        <Heart className="h-3.5 w-3.5 fill-white" />
                        {profile?.hearts ?? 5}/{profile?.max_hearts ?? 5}
                      </div>
                      <StreakBadge days={profile?.streak_days ?? 0} />
                    </div>
                  </div>
                  <img src={mascot} alt="Saberito" className="w-24 h-24 drop-shadow-xl hidden sm:block" />
                </div>
              </div>

              <XPBar current={xpInLevel} max={xpForNextLevel} level={currentLevel} />

              {juegosPendientes.length > 0 && (
                <div className="bg-gradient-to-r from-[#FF4B4B] to-[#FF6B6B] rounded-3xl p-5 shadow-[0_4px_0_0_#CC0000]">
                  <div className="flex items-center justify-between text-white">
                    <div>
                      <div className="text-sm opacity-90 font-bold uppercase tracking-wider">Juegos pendientes</div>
                      <div className="text-xl font-extrabold mt-1">{juegosPendientes.length} juego{juegosPendientes.length !== 1 ? "s" : ""}</div>
                      <p className="text-sm opacity-80 mt-0.5">
                        {juegosPendientes[0]?.actividad?.materia?.nombre || "Varios"} &middot;{" "}
                        {juegosPendientes[0]?.actividad?.titulo || ""}
                      </p>
                    </div>
                    <Button onClick={() => handlePlay(juegosPendientes[0].id)}
                      className="bg-white text-[#FF4B4B] font-extrabold px-6 py-5 shadow-[0_4px_0_0_#CC0000] hover:bg-gray-100 active:translate-y-1 active:shadow-none transition-all rounded-xl">
                      <Zap className="h-5 w-5 mr-1" /> Jugar ahora
                    </Button>
                  </div>
                </div>
              )}

              <div className="flex items-center justify-between">
                <h2 className="text-xl font-extrabold text-[#1A1A2E]">Mis materias</h2>
                <div className="flex gap-2 overflow-x-auto pb-2">
                  <button onClick={() => setSelectedMateria(null)}
                    className={cn("px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all border-2",
                      !selectedMateria ? "bg-[#58CC02] text-white border-[#58CC02]" : "border-gray-200 text-gray-500 hover:border-[#58CC02]")}>
                    Todas
                  </button>
                  {Array.from(new Set(filteredMaterias.map((m) => m.nombre))).slice(0, 6).map((name) => (
                    <button key={name} onClick={() => setSelectedMateria(selectedMateria === name ? null : name)}
                      className={cn("px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all border-2",
                        selectedMateria === name ? "bg-[#58CC02] text-white border-[#58CC02]" : "border-gray-200 text-gray-500 hover:border-[#58CC02]")}>
                      {getMateriaIcon(name)} {name}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                {displayedMaterias.map((materia) => (
                  <SubjectPath key={materia.id} materia={materia} juegos={juegos} onPlay={handlePlay} />
                ))}
              </div>
            </div>

            <aside className="lg:w-80 shrink-0 space-y-6">
              <LeagueCard
                tier={profile?.league_tier || "bronce"}
                division={profile?.league_division || 3}
                xpThisWeek={xpInLevel}
                xpToNext={Math.max(xpForNextLevel - xpInLevel, 100)}
                rank={Math.floor(Math.random() * 10) + 1}
                totalParticipants={30}
              />
              {user && <StreakCalendar userId={user.id} streakDays={profile?.streak_days ?? 0} />}
              {user && <DailyChallenges userId={user.id} />}

              <div className="bg-gradient-to-br from-[#1CB0F6] to-[#0D8EC4] rounded-3xl p-5 shadow-[0_4px_0_0_#0D8EC4] text-white">
                <BookOpen className="h-6 w-6 mb-2 opacity-80" />
                <h3 className="font-extrabold text-sm opacity-90 uppercase tracking-wider">Diagnóstico</h3>
                <p className="font-bold mt-2 text-sm leading-relaxed">
                  ¿No sabes por dónde empezar? Toma el test de diagnóstico.
                </p>
                <Button onClick={() => navigate("/app/student/diagnostico")}
                  variant="secondary" size="sm"
                  className="mt-3 bg-white text-[#1CB0F6] font-extrabold hover:bg-gray-100 shadow-[0_3px_0_0_#0D8EC4] active:translate-y-1 active:shadow-none transition-all">
                  Iniciar diagnóstico
                </Button>
              </div>
            </aside>
          </div>
        )}

        {section === "mapa" && user && (
          <div className="flex flex-col lg:flex-row gap-8">
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-3 mb-6">
                <img src={mascot} alt="Saberito" className="w-16 h-16 drop-shadow-xl" />
                <div>
                  <h2 className="text-2xl font-extrabold text-[#1A1A2E]">Tu camino de aprendizaje</h2>
                  <p className="text-sm text-gray-500">Completa los nodos para avanzar en cada materia</p>
                </div>
              </div>

              <div className="space-y-8">
                {displayedMaterias.length > 0 ? displayedMaterias.map((materia) => {
                  const materiaJuegos = juegos.filter((j) => j.actividad?.materia?.nombre === materia.nombre);
                  const completados = materiaJuegos.filter((j) => j.completado);
                  const nodes = materia.dba_codes.map((dba, i) => ({
                    id: `${materia.id}-${dba}`,
                    title: dba,
                    dba: dba,
                    skill: ["reading", "listening", "speaking", "writing"][i % 4],
                    completed: i < completados.length,
                    unlocked: i <= completados.length,
                    stars: i < completados.length ? Math.min(3, Math.floor(Math.random() * 3) + 1) : 0,
                    xp: 50 + i * 10,
                  }));

                  return (
                    <div key={materia.id}>
                      <div className="flex items-center gap-3 mb-4">
                        <span className="text-2xl">{materia.icono}</span>
                        <h3 className="font-extrabold text-lg text-[#1A1A2E]">{materia.nombre}</h3>
                        <span className="text-xs font-bold text-gray-400">{completados.length}/{materia.dba_codes.length}</span>
                      </div>
                      <LessonMap nodes={nodes} onSelect={(id) => {
                        const idx = materia.dba_codes.findIndex((dba) => `${materia.id}-${dba}` === id);
                        if (idx < materiaJuegos.length && !materiaJuegos[idx].completado) {
                          navigate(`/app/student/play?juego=${materiaJuegos[idx].id}`);
                        } else {
                          navigate("/app/student/play");
                        }
                      }} />
                    </div>
                  );
                }) : (
                  <div className="text-center py-12">
                    <Loader2 className="h-8 w-8 animate-spin text-gray-300 mx-auto" />
                    <p className="text-gray-400 mt-3 font-bold">Cargando materias...</p>
                  </div>
                )}
              </div>
            </div>

            <aside className="lg:w-72 shrink-0">
              {user && <DailyChallenges userId={user.id} />}
            </aside>
          </div>
        )}

        {section === "perfil" && user && (
          <div className="max-w-2xl mx-auto">
            <ProfileSection userId={user.id} />
          </div>
        )}

      </div>
    </AppShell>
  );
};

export default StudentDashboard;
