import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { AppShell, NavItem } from "@/components/app/AppShell";
import { Home, Sparkles, Medal, Target, Trophy, ShoppingBag, BookOpen, Zap } from "lucide-react";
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

const nav: NavItem[] = [
  { to: "#", label: "", icon: Home },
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
  { key: "mapa", label: "Inicio", icon: Home },
  { key: "liga", label: "Liga", icon: Medal },
  { key: "desafios", label: "Desafíos", icon: Target },
  { key: "perfil", label: "Perfil", icon: Trophy },
  { key: "tienda", label: "Tienda", icon: ShoppingBag },
  { key: "practicar", label: "Practicar", icon: BookOpen },
];

const StudentDashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [tab, setTab] = useState("mapa");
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
    <AppShell nav={nav} roleLabel="" userName={profile?.full_name || ""} hideSidebar>
      <div className="min-h-screen bg-[#0a0a1a]">
        {tab !== "mapa" && (
          <div className="relative z-20 px-4 pt-4 pb-2 bg-[#0a0a1a]">
            <DuolingoHeader
              streakDays={profile?.streak_days ?? 0}
              gems={gems}
              hearts={profile?.hearts ?? 5}
              maxHearts={profile?.max_hearts ?? 5}
              energy={profile?.total_games_done ?? 0}
              userName={profile?.full_name || "Estudiante"}
            />
          </div>
        )}

        {tab === "mapa" && user && (
          <>
            <div className="fixed top-0 left-0 right-0 z-20 px-4 pt-4 pb-2" style={{ background: "linear-gradient(180deg, #0a0a1a 0%, transparent 100%)" }}>
              <DuolingoHeader
                streakDays={profile?.streak_days ?? 0}
                gems={gems}
                hearts={profile?.hearts ?? 5}
                maxHearts={profile?.max_hearts ?? 5}
                energy={profile?.total_games_done ?? 0}
                userName={profile?.full_name || "Estudiante"}
              />
            </div>
            <HomeMap materias={materias} juegos={juegos} grado={grado} />
          </>
        )}

        {tab === "liga" && (
          <div className="relative z-10 px-4 pb-24">
            <LeagueView
              tier={profile?.league_tier || "bronce"}
              division={profile?.league_division || 3}
              xpThisWeek={profile?.xp ?? 0}
            />
          </div>
        )}

        {tab === "desafios" && user && (
          <div className="relative z-10 px-4 pb-24">
            <ChallengesView userId={user.id} />
          </div>
        )}

        {tab === "perfil" && user && (
          <div className="relative z-10 px-4 pb-24">
            <ProfileView userId={user.id} profile={profile} />
          </div>
        )}

        {tab === "tienda" && (
          <div className="relative z-10 px-4 pb-24">
            <StoreView gems={gems} onBuy={handleBuy} />
          </div>
        )}

        {tab === "practicar" && (
          <div className="relative z-10 px-4 pb-24">
            <PracticeView materias={materias} juegos={juegos} onStartGame={handlePlay} />
          </div>
        )}

        <nav className="fixed bottom-0 left-0 right-0 z-50 bg-[#0F0F1A]/95 backdrop-blur-xl border-t border-white/10" style={{ paddingBottom: "env(safe-area-inset-bottom, 0px)" }}>
          <div className="flex items-center justify-around px-2 py-1">
            {TABS.map((t) => {
              const active = tab === t.key;
              return (
                <button key={t.key} onClick={() => setTab(t.key)}
                  className={cn(
                    "flex flex-col items-center gap-0.5 py-2 px-3 rounded-xl transition-all relative",
                    active ? "text-[#58CC02]" : "text-gray-500 hover:text-gray-300"
                  )}>
                  {active && tab === "mapa" && (
                    <div className="absolute -top-1 left-1/2 -translate-x-1/2 w-8 h-1 bg-[#58CC02] rounded-full" />
                  )}
                  <t.icon className={cn("h-5 w-5", active && "drop-shadow-[0_0_8px_rgba(88,204,2,0.5)]")} />
                  <span className={cn("text-[10px] font-bold", active && "text-[#58CC02]")}>{t.label}</span>
                </button>
              );
            })}
          </div>
        </nav>
      </div>
    </AppShell>
  );
};

export default StudentDashboard;
