import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { AppShell, NavItem } from "@/components/app/AppShell";
import { Home, Gamepad2, Trophy, Target, Zap, Sparkles, Medal, ShoppingBag, BookOpen } from "lucide-react";
import { cn } from "@/lib/utils";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { useMaterias, useJuegos } from "@/hooks/useData";
import { DuolingoHeader } from "@/components/student/DuolingoHeader";
import { HomeMap } from "@/components/student/HomeMap";
import { LeagueView } from "@/components/student/LeagueView";
import { ChallengesView } from "@/components/student/ChallengesView";
import { ProfileView } from "@/components/student/ProfileView";
import { StoreView } from "@/components/student/StoreView";
import { PracticeView } from "@/components/student/PracticeView";
import mascot from "@/assets/mascot-jaguar.png";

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

const TABS = [
  { key: "inicio", label: "Inicio", icon: Home },
  { key: "mapa", label: "Mapa", icon: Sparkles },
  { key: "liga", label: "Liga", icon: Medal },
  { key: "desafios", label: "Desafíos", icon: Target },
  { key: "perfil", label: "Perfil", icon: Trophy },
  { key: "tienda", label: "Tienda", icon: ShoppingBag },
  { key: "practicar", label: "Practicar", icon: BookOpen },
];

const StudentDashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [tab, setTab] = useState("inicio");
  const [profile, setProfile] = useState<StudentProfile | null>(null);
  const [gems, setGems] = useState(500);

  const grado = profile?.grade || "9°";
  const { data: materias } = useMaterias();
  const { data: juegos } = useJuegos(user?.id);

  useEffect(() => {
    if (!user) return;
    supabase.from("profiles").select("*").eq("id", user.id).single().then(({ data }) => {
      if (data) setProfile(data as unknown as StudentProfile);
    });
  }, [user]);

  const handleBuy = (item: string, cost: number) => {
    setGems((prev) => Math.max(prev - cost, 0));
  };

  const handlePlay = (juegoId?: string) => {
    if (juegoId) navigate(`/app/student/play?juego=${juegoId}`);
    else {
      const pendientes = juegos.filter((j) => !j.completado);
      if (pendientes.length > 0) navigate(`/app/student/play?juego=${pendientes[0].id}`);
      else navigate("/app/student/play");
    }
  };

  return (
    <AppShell nav={nav} roleLabel="Estudiante" roleColor="duo" userName={profile?.full_name || ""}>
      <div className="animate-fade-in-up">

        <DuolingoHeader
          streakDays={profile?.streak_days ?? 0}
          gems={gems}
          hearts={profile?.hearts ?? 5}
          maxHearts={profile?.max_hearts ?? 5}
          energy={profile?.total_games_done ?? 0}
          userName={profile?.full_name || "Estudiante"}
        />

        <div className="flex gap-1 sm:gap-2 overflow-x-auto pb-3 mb-6 scrollbar-hide">
          {TABS.map((t) => {
            const active = tab === t.key;
            return (
              <button key={t.key} onClick={() => setTab(t.key)}
                className={cn(
                  "flex items-center gap-1.5 px-3 sm:px-5 py-2.5 rounded-2xl text-xs sm:text-sm font-extrabold whitespace-nowrap transition-all border-2 shrink-0",
                  active
                    ? "bg-[#58CC02] text-white border-[#58CC02] shadow-[0_3px_0_0_#3F9E00] -translate-y-0.5"
                    : "bg-white text-gray-500 border-gray-200 hover:border-[#58CC02] hover:text-[#58CC02]"
                )}>
                <t.icon className={cn("h-4 w-4", active && "text-white")} />
                {t.label}
              </button>
            );
          })}
        </div>

        {tab === "inicio" && (
          <div className="flex items-center justify-center min-h-[300px]">
            <div className="text-center">
              <img src={mascot} alt="Saberito" className="h-20 mx-auto drop-shadow-xl animate-float mb-4" />
              <h2 className="text-2xl font-extrabold text-[#1A1A2E]">¡Bienvenido, {profile?.full_name?.split(" ")[0] || "Estudiante"}!</h2>
              <p className="text-gray-500 mt-1">Selecciona una sección para empezar</p>
              <div className="flex flex-wrap justify-center gap-2 mt-6">
                <button onClick={() => setTab("mapa")}
                  className="bg-[#58CC02] text-white font-extrabold px-6 py-3 rounded-2xl shadow-[0_4px_0_0_#3F9E00] active:translate-y-1 active:shadow-none transition-all">
                  <Sparkles className="h-5 w-5 inline mr-2" />Ver mapa de lecciones
                </button>
                <button onClick={() => handlePlay()}
                  className="bg-[#1CB0F6] text-white font-extrabold px-6 py-3 rounded-2xl shadow-[0_4px_0_0_#0D8EC4] active:translate-y-1 active:shadow-none transition-all">
                  <Zap className="h-5 w-5 inline mr-2" />Jugar ahora
                </button>
              </div>
            </div>
          </div>
        )}

        {tab === "mapa" && user && (
          <HomeMap materias={materias} juegos={juegos} grado={grado} />
        )}

        {tab === "liga" && (
          <LeagueView
            tier={profile?.league_tier || "bronce"}
            division={profile?.league_division || 3}
            xpThisWeek={profile?.xp ?? 0}
          />
        )}

        {tab === "desafios" && user && (
          <ChallengesView userId={user.id} />
        )}

        {tab === "perfil" && user && (
          <ProfileView userId={user.id} profile={profile} />
        )}

        {tab === "tienda" && (
          <StoreView gems={gems} onBuy={handleBuy} />
        )}

        {tab === "practicar" && (
          <PracticeView materias={materias} juegos={juegos} onStartGame={handlePlay} />
        )}

      </div>
    </AppShell>
  );
};

export default StudentDashboard;
