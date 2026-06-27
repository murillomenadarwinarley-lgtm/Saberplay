import { useEffect, useState } from "react";
import { Calendar, Flame, Trophy, Star, Medal, Sparkles, Gamepad2, TrendingUp, Users, Crown, Gift } from "lucide-react";
import { cn } from "@/lib/utils";
import { supabase } from "@/integrations/supabase/client";
import mascot from "@/assets/mascot-jaguar.png";

interface ProfileViewProps {
  userId: string;
  profile: {
    full_name: string;
    grade: string;
    xp: number;
    level: number;
    streak_days: number;
    league_tier: string;
    total_games_done: number;
    total_xp_earned: number;
  } | null;
}

const TIER_LABELS: Record<string, string> = {
  bronce: "Bronce", plata: "Plata", oro: "Oro", perla: "Perla", diamante: "Diamante", obsidiana: "Obsidiana",
};

const MOCK_FRIENDS = [
  { name: "Valentina", streak: 12, xp: 3400 },
  { name: "Santiago", streak: 8, xp: 2800 },
  { name: "Camila", streak: 5, xp: 1900 },
  { name: "Mateo", streak: 3, xp: 1200 },
];

const MOCK_MEDALS = Array.from({ length: 12 }, (_, i) => ({
  month: i + 1,
  name: `${["Ene", "Feb", "Mar", "Abr", "May", "Jun", "Jul", "Ago", "Sep", "Oct", "Nov", "Dic"][i]}`,
  unlocked: i < new Date().getMonth(),
}));

const ALL_ACHIEVEMENTS = [
  { icon: "🎮", name: "Primer juego", desc: "Completa tu primer juego", cond: (g: number) => g >= 1 },
  { icon: "🔥", name: "Racha 3", desc: "Mantén 3 días de racha", cond: (g: number, s: number) => s >= 3 },
  { icon: "🔥🔥", name: "Racha 7", desc: "Mantén 7 días de racha", cond: (g: number, s: number) => s >= 7 },
  { icon: "💯", name: "Perfecto", desc: "Consigue 100% en un juego", cond: (g: number, s: number, p: number) => g >= 1 },
  { icon: "📐", name: "Matemático", desc: "Completa 3 juegos de Matemáticas", cond: (g: number, s: number, p: number, m: number) => m >= 3 },
  { icon: "📖", name: "Lector", desc: "Completa 3 juegos de Español", cond: () => false },
  { icon: "🔬", name: "Científico", desc: "Completa 3 juegos de Ciencias", cond: () => false },
  { icon: "⭐", name: "10 juegos", desc: "Completa 10 juegos", cond: (g: number) => g >= 10 },
  { icon: "🏆", name: "50 juegos", desc: "Completa 50 juegos", cond: (g: number) => g >= 50 },
  { icon: "💎", name: "100 juegos", desc: "Completa 100 juegos", cond: (g: number) => g >= 100 },
  { icon: "👑", name: "Liga Oro", desc: "Llega a liga Oro", cond: (g: number, s: number, p: number, m: number, l: number) => l >= 90 },
  { icon: "🚀", name: "500 XP", desc: "Gana 500 XP", cond: (g: number, s: number, p: number, m: number, l: number, x: number) => x >= 500 },
  { icon: "🌠", name: "2000 XP", desc: "Gana 2000 XP", cond: (g: number, s: number, p: number, m: number, l: number, x: number) => x >= 2000 },
];

export const ProfileView = ({ userId, profile }: ProfileViewProps) => {
  const [materiasJugadas, setMateriasJugadas] = useState<Record<string, number>>({});

  useEffect(() => {
    if (!userId) return;
    supabase.from("juegos_generados").select("*, actividad:actividades(*, materia:materias(*))")
      .eq("estudiante_id", userId).eq("completado", true)
      .then(({ data }) => {
        const counts: Record<string, number> = {};
        (data ?? []).forEach((j: any) => {
          const name = j.actividad?.materia?.nombre || "Otra";
          counts[name] = (counts[name] || 0) + 1;
        });
        setMateriasJugadas(counts);
      });
  }, [userId]);

  const gamesTotal = profile?.total_games_done ?? 0;
  const streak = profile?.streak_days ?? 0;
  const xp = profile?.total_xp_earned ?? 0;
  const level = profile?.level ?? 1;
  const league = profile?.league_tier ?? "bronce";

  const leagueRank = { bronce: 1, plata: 2, oro: 3, perla: 4, diamante: 5, obsidiana: 6 }[league] || 1;

  return (
    <div className="max-w-2xl mx-auto space-y-6">

      <div className="bg-gradient-to-br from-[#1A1A2E] via-[#2D2D5E] to-[#1A1A2E] rounded-3xl p-6 text-white shadow-[0_8px_30px_rgba(26,26,46,0.5)] relative overflow-hidden">
        <div className="absolute top-0 right-0 w-40 h-40 bg-[#58CC02]/5 rounded-full -mr-10 -mt-10" />
        <div className="absolute bottom-0 left-0 w-32 h-32 bg-[#1CB0F6]/5 rounded-full -ml-10 -mb-10" />

        <div className="flex items-start gap-5 relative z-10">
          <div className="relative">
            <img src={mascot} alt="Saberito" className="w-24 h-24 drop-shadow-2xl" />
            <div className="absolute -bottom-1 -right-1 bg-[#58CC02] rounded-full p-1.5 border-2 border-[#1A1A2E]">
              <Sparkles className="h-4 w-4 text-white" />
            </div>
          </div>
          <div className="flex-1">
            <h2 className="text-2xl font-extrabold">{profile?.full_name || "Estudiante"}</h2>
            <div className="flex items-center gap-2 text-sm text-gray-400 mt-1">
              <Calendar className="h-3.5 w-3.5" />
              <span>Grado {profile?.grade || "9°"} · Miembro desde junio 2026</span>
            </div>
            <div className="flex items-center gap-3 mt-3">
              <div className="flex items-center gap-1 bg-white/10 rounded-full px-3 py-1.5 text-xs font-bold">
                <Flame className="h-3.5 w-3.5 text-[#FF4B4B]" />
                {streak} racha
              </div>
              <div className="flex items-center gap-1 bg-white/10 rounded-full px-3 py-1.5 text-xs font-bold">
                <Trophy className="h-3.5 w-3.5 text-[#FFC800]" />
                {TIER_LABELS[league] || "Bronce"}
              </div>
              <div className="flex items-center gap-1 bg-white/10 rounded-full px-3 py-1.5 text-xs font-bold">
                <Star className="h-3.5 w-3.5 text-[#1CB0F6]" />
                Nv. {level}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-3">
        <div className="bg-white rounded-2xl border-2 border-gray-100 p-4 text-center shadow-[0_2px_12px_rgba(0,0,0,0.06)]">
          <Gamepad2 className="h-6 w-6 text-[#1CB0F6] mx-auto mb-1" />
          <div className="text-2xl font-extrabold text-[#1A1A2E]">{gamesTotal}</div>
          <div className="text-xs text-gray-400 font-bold">Juegos</div>
        </div>
        <div className="bg-white rounded-2xl border-2 border-gray-100 p-4 text-center shadow-[0_2px_12px_rgba(0,0,0,0.06)]">
          <Star className="h-6 w-6 text-[#FFC800] mx-auto mb-1" />
          <div className="text-2xl font-extrabold text-[#1A1A2E]">{xp.toLocaleString()}</div>
          <div className="text-xs text-gray-400 font-bold">XP total</div>
        </div>
        <div className="bg-white rounded-2xl border-2 border-gray-100 p-4 text-center shadow-[0_2px_12px_rgba(0,0,0,0.06)]">
          <TrendingUp className="h-6 w-6 text-[#58CC02] mx-auto mb-1" />
          <div className="text-2xl font-extrabold text-[#1A1A2E]">{level}</div>
          <div className="text-xs text-gray-400 font-bold">Nivel</div>
        </div>
      </div>

      <div className="bg-white rounded-3xl border-2 border-gray-100 shadow-[0_2px_12px_rgba(0,0,0,0.06)] p-5">
        <div className="flex items-center gap-2 mb-4">
          <Flame className="h-5 w-5 text-[#FF4B4B]" />
          <h3 className="font-extrabold text-sm text-gray-400 uppercase tracking-wider">Rachas entre compañeros</h3>
        </div>
        <div className="space-y-2">
          <div className="flex items-center justify-between bg-[#E5F5D6] rounded-xl px-4 py-2.5 border border-[#58CC02]/30">
            <div className="flex items-center gap-3">
              <img src={mascot} className="h-8 w-8 rounded-full border-2 border-[#58CC02]" />
              <div>
                <div className="font-extrabold text-sm text-[#1A1A2E]">Tú</div>
                <div className="text-xs text-gray-500">#{streak} días 🔥</div>
              </div>
            </div>
            <Crown className="h-5 w-5 text-[#FFC800]" />
          </div>
          {MOCK_FRIENDS.map((f, i) => (
            <div key={i} className="flex items-center justify-between px-4 py-2 rounded-xl hover:bg-gray-50 transition-all">
              <div className="flex items-center gap-3">
                <div className="h-8 w-8 rounded-full bg-gradient-to-br from-gray-200 to-gray-300 flex items-center justify-center text-sm font-bold text-gray-600">
                  {f.name[0]}
                </div>
                <div>
                  <div className="font-bold text-sm text-[#1A1A2E]">{f.name}</div>
                  <div className="text-xs text-gray-400">Racha {f.days} días · {f.xp} XP</div>
                </div>
              </div>
              <Flame className={cn("h-4 w-4", f.days >= 7 ? "text-[#FF4B4B]" : f.days >= 3 ? "text-[#FFC800]" : "text-gray-300")} />
            </div>
          ))}
        </div>
      </div>

      <div className="bg-white rounded-3xl border-2 border-gray-100 shadow-[0_2px_12px_rgba(0,0,0,0.06)] p-5">
        <div className="flex items-center gap-2 mb-4">
          <Medal className="h-5 w-5 text-[#FFC800]" />
          <h3 className="font-extrabold text-sm text-gray-400 uppercase tracking-wider">Medallas mensuales</h3>
        </div>
        <div className="grid grid-cols-6 gap-3">
          {MOCK_MEDALS.map((m) => (
            <div key={m.month} className="text-center">
              <div className={cn(
                "h-14 w-14 rounded-full flex items-center justify-center text-2xl mx-auto transition-all",
                m.unlocked
                  ? "bg-gradient-to-br from-[#FFC800] to-[#FFD633] shadow-[0_4px_15px_rgba(255,200,0,0.3)]"
                  : "bg-gray-100 grayscale opacity-30"
              )}>
                {m.unlocked ? ["🏅", "🥇", "🥈", "🥉", "⭐", "🎖️", "🏆", "💎", "👑", "🌙", "☀️", "🎯"][m.month - 1] : "🔒"}
              </div>
              <div className="text-[10px] text-gray-400 font-bold mt-1">{m.name}</div>
            </div>
          ))}
        </div>
      </div>

      <div className="bg-white rounded-3xl border-2 border-gray-100 shadow-[0_2px_12px_rgba(0,0,0,0.06)] p-5">
        <div className="flex items-center gap-2 mb-4">
          <Trophy className="h-5 w-5 text-[#FFC800]" />
          <h3 className="font-extrabold text-sm text-gray-400 uppercase tracking-wider">Logros</h3>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {ALL_ACHIEVEMENTS.slice(0, 9).map((a, i) => {
            const unlocked = a.cond(gamesTotal, streak, 0, Object.values(materiasJugadas).reduce((s, v) => s + v, 0), leagueRank, xp);
            return (
              <div key={i} className={cn(
                "rounded-2xl p-4 text-center border-2 transition-all",
                unlocked ? "bg-[#E5F5D6] border-[#58CC02]" : "bg-gray-50 border-gray-100 opacity-60"
              )}>
                <div className={cn("text-3xl mb-2", !unlocked && "grayscale")}>{a.icon}</div>
                <div className={cn("font-extrabold text-xs", unlocked ? "text-[#58CC02]" : "text-gray-400")}>{a.name}</div>
                <div className="text-[10px] text-gray-400 mt-0.5">{a.desc}</div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="bg-gradient-to-br from-[#1CB0F6] to-[#0D8EC4] rounded-3xl p-5 text-white shadow-[0_4px_0_0_#0D8EC4]">
        <div className="flex items-center gap-2 mb-3">
          <Users className="h-5 w-5" />
          <h3 className="font-extrabold text-sm uppercase tracking-wider">Materias practicadas</h3>
        </div>
        <div className="flex flex-wrap gap-2">
          {Object.entries(materiasJugadas).map(([name, count]) => (
            <div key={name} className="bg-white/20 rounded-full px-3 py-1.5 text-sm font-bold">
              {name} · {count} juegos
            </div>
          ))}
          {Object.keys(materiasJugadas).length === 0 && (
            <div className="text-sm opacity-80">Aún no has completado juegos. ¡Empieza ahora!</div>
          )}
        </div>
      </div>
    </div>
  );
};
