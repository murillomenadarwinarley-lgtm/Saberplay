import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Trophy, Star, Gamepad2, Medal, Sparkles, Target, TrendingUp } from "lucide-react";
import { cn } from "@/lib/utils";
import mascot from "@/assets/mascot-jaguar.png";

const MEDAL_EMOJIS: Record<string, string> = {
  "🏅": "🏅", "🥇": "🥇", "🥈": "🥈", "🥉": "🥉", "⭐": "⭐",
};

interface ProfileStats {
  full_name: string;
  grade: string;
  xp: number;
  level: number;
  streak_days: number;
  total_games_done: number;
  total_xp_earned: number;
}

interface ProfileSectionProps {
  userId: string;
}

interface LogroData {
  id: string;
  nombre: string;
  icono: string;
  obtenido: boolean;
}

interface MedallaData {
  id: string;
  nombre: string;
  descripcion: string | null;
  icono: string;
  obtenida: boolean;
  mes: number;
  anio: number;
}

const MONTHS = ["Ene", "Feb", "Mar", "Abr", "May", "Jun", "Jul", "Ago", "Sep", "Oct", "Nov", "Dic"];

export const ProfileSection = ({ userId }: ProfileSectionProps) => {
  const [stats, setStats] = useState<ProfileStats | null>(null);
  const [logros, setLogros] = useState<LogroData[]>([]);
  const [medallas, setMedallas] = useState<MedallaData[]>([]);

  useEffect(() => {
    if (!userId) return;

    supabase.from("profiles").select("*").eq("id", userId).single().then(({ data }) => {
      if (data) setStats(data as unknown as ProfileStats);
    });

    supabase.from("logros").select("*").then(({ data: all }) => {
      const allLogros = (all ?? []) as Array<{ id: string; nombre: string; icono: string }>;
      supabase
        .from("logros_estudiante")
        .select("logro_id")
        .eq("estudiante_id", userId)
        .then(({ data: obtained }) => {
          const obtainedIds = new Set((obtained ?? []).map((o: any) => o.logro_id));
          setLogros(allLogros.map((l) => ({ ...l, obtenido: obtainedIds.has(l.id) })));
        });
    });

    supabase.from("medallas").select("*").then(({ data: all }) => {
      const allMed = (all ?? []) as MedallaData[];
      supabase
        .from("medallas_estudiante")
        .select("medalla_id")
        .eq("estudiante_id", userId)
        .then(({ data: obtained }) => {
          const obtainedIds = new Set((obtained ?? []).map((o: any) => o.medalla_id));
          setMedallas(allMed.map((m) => ({ ...m, obtenida: obtainedIds.has(m.id) })));
        });
    });
  }, [userId]);

  return (
    <div className="space-y-6">
      {stats && (
        <div className="bg-gradient-to-br from-[#1A1A2E] to-[#2D2D5E] rounded-3xl p-6 text-white shadow-[0_8px_30px_rgba(26,26,46,0.3)]">
          <div className="flex items-center gap-4">
            <img src={mascot} alt="Saberito" className="w-20 h-20 drop-shadow-xl" />
            <div>
              <h2 className="text-2xl font-extrabold">{stats.full_name}</h2>
              <p className="text-sm opacity-80">Grado {stats.grade}</p>
              <div className="flex items-center gap-3 mt-2">
                <div className="flex items-center gap-1 bg-white/20 rounded-full px-3 py-1 text-xs font-bold">
                  <Star className="h-3 w-3 text-[#FFC800]" />
                  Nivel {stats.level}
                </div>
                <div className="flex items-center gap-1 bg-white/20 rounded-full px-3 py-1 text-xs font-bold">
                  <Trophy className="h-3 w-3 text-[#FFC800]" />
                  {stats.total_xp_earned} XP
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-3 gap-3">
        <div className="bg-white rounded-2xl border-2 border-gray-100 p-4 text-center">
          <Gamepad2 className="h-5 w-5 text-[#1CB0F6] mx-auto mb-1" />
          <div className="text-xl font-extrabold text-[#1A1A2E]">{stats?.total_games_done ?? 0}</div>
          <div className="text-xs text-gray-400 font-bold">Juegos</div>
        </div>
        <div className="bg-white rounded-2xl border-2 border-gray-100 p-4 text-center">
          <Star className="h-5 w-5 text-[#FFC800] mx-auto mb-1" />
          <div className="text-xl font-extrabold text-[#1A1A2E]">{stats?.xp ?? 0}</div>
          <div className="text-xs text-gray-400 font-bold">XP total</div>
        </div>
        <div className="bg-white rounded-2xl border-2 border-gray-100 p-4 text-center">
          <TrendingUp className="h-5 w-5 text-[#58CC02] mx-auto mb-1" />
          <div className="text-xl font-extrabold text-[#1A1A2E]">{stats?.level ?? 1}</div>
          <div className="text-xs text-gray-400 font-bold">Nivel</div>
        </div>
      </div>

      {logros.length > 0 && (
        <div>
          <div className="flex items-center gap-2 mb-3">
            <Medal className="h-5 w-5 text-[#FFC800]" />
            <h3 className="font-extrabold text-sm text-gray-400 uppercase tracking-wider">Logros</h3>
          </div>
          <div className="grid grid-cols-5 gap-2">
            {logros.slice(0, 10).map((l) => (
              <div key={l.id} className={cn(
                "h-14 w-14 rounded-2xl flex items-center justify-center text-2xl transition-all",
                l.obtenido ? "bg-[#E5F5D6] shadow-[0_2px_8px_rgba(88,204,2,0.2)]" : "bg-gray-100 grayscale opacity-40"
              )} title={l.nombre}>
                {l.icono}
              </div>
            ))}
          </div>
        </div>
      )}

      {medallas.length > 0 && (
        <div>
          <div className="flex items-center gap-2 mb-3">
            <Sparkles className="h-5 w-5 text-[#FFC800]" />
            <h3 className="font-extrabold text-sm text-gray-400 uppercase tracking-wider">Medallas mensuales</h3>
          </div>
          <div className="grid grid-cols-6 gap-2">
            {medallas.map((m) => (
              <div key={m.id} className="text-center">
                <div className={cn(
                  "h-12 w-12 rounded-full flex items-center justify-center text-xl mx-auto transition-all",
                  m.obtenida ? "bg-gradient-to-br from-[#FFC800] to-[#FFD633] shadow-[0_2px_8px_rgba(255,200,0,0.3)]" : "bg-gray-100 grayscale opacity-30"
                )}>
                  {m.icono}
                </div>
                <div className="text-[9px] text-gray-400 font-bold mt-1">{MONTHS[m.mes - 1]} {String(m.anio).slice(2)}</div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
