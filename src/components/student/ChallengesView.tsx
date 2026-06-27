import { useState, useEffect } from "react";
import { Clock, Gift, Zap, Target, Flame, Star, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";

interface ChallengesViewProps {
  userId: string;
}

const MONTH_CHALLENGES = [
  { title: "Completa 30 juegos en junio", current: 18, target: 30, reward: 500, icon: "🏆" },
  { title: "Gana 2000 XP en el mes", current: 1240, target: 2000, reward: 300, icon: "⚡" },
  { title: "Mantén racha de 7 días", current: 5, target: 7, reward: 200, icon: "🔥" },
];

const DAILY_MISSIONS = [
  { title: "Juego rápido", desc: "Completa 1 juego de cualquier materia", xp: 30, icon: "🎮", progress: 0, target: 1 },
  { title: "Repaso de vocabulario", desc: "Responde 5 preguntas correctas", xp: 50, icon: "📝", progress: 3, target: 5 },
  { title: "Racha del día", desc: "Juega 2 juegos seguidos hoy", xp: 40, icon: "🔥", progress: 1, target: 2 },
];

const CHESTS = [
  { tier: "bronce", time: 4, icon: "📦", color: "#CD7F32", xp: 50 },
  { tier: "plata", time: 8, icon: "📦", color: "#A0A0A0", xp: 100 },
  { tier: "oro", time: 24, icon: "📦", color: "#FFC800", xp: 200 },
];

export const ChallengesView = ({ userId }: ChallengesViewProps) => {
  const [totalGames, setTotalGames] = useState(0);
  const [claimedMonth, setClaimedMonth] = useState<Set<number>>(new Set());
  const [claimedDaily, setClaimedDaily] = useState<Set<number>>(new Set());

  useEffect(() => {
    if (!userId) return;
    const today = new Date().toISOString().split("T")[0];
    supabase.from("juegos_generados").select("id", { count: "exact", head: true })
      .eq("estudiante_id", userId).eq("completado", true)
      .then(({ count }) => setTotalGames(count ?? 0));
  }, [userId]);

  const [timeLeft, setTimeLeft] = useState({ hours: 6, mins: 34, secs: 12 });
  useEffect(() => {
    const interval = setInterval(() => {
      setTimeLeft((prev) => {
        let { hours, mins, secs } = prev;
        secs--;
        if (secs < 0) { secs = 59; mins--; }
        if (mins < 0) { mins = 59; hours--; }
        if (hours < 0) { hours = 23; }
        return { hours, mins, secs };
      });
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="space-y-6">

      <div className="bg-gradient-to-br from-[#6B3FA0] to-[#9B59B6] rounded-3xl p-6 text-white shadow-[0_8px_30px_rgba(107,63,160,0.4)]">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Clock className="h-5 w-5 text-[#FFC800]" />
            <h2 className="text-xl font-extrabold">Desafío del mes</h2>
          </div>
          <div className="bg-white/20 rounded-full px-3 py-1 text-xs font-bold">
            {String(timeLeft.hours).padStart(2, "0")}:{String(timeLeft.mins).padStart(2, "0")}:{String(timeLeft.secs).padStart(2, "0")}
          </div>
        </div>

        <div className="space-y-3">
          {MONTH_CHALLENGES.map((c, i) => {
            const pct = Math.min((c.current / c.target) * 100, 100);
            const isDone = claimedMonth.has(i);
            return (
              <div key={i} className="bg-white/10 rounded-2xl p-4 backdrop-blur-sm">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <span className="text-2xl">{c.icon}</span>
                    <div>
                      <div className="font-extrabold text-sm">{c.title}</div>
                      <div className="text-xs text-white/70">{c.current}/{c.target}</div>
                    </div>
                  </div>
                  {isDone ? (
                    <div className="text-[#58CC02] text-xs font-extrabold">✓ RECLAMADO</div>
                  ) : pct >= 100 ? (
                    <Button className="bg-[#58CC02] text-white text-xs font-extrabold px-3 py-1 rounded-xl h-auto"
                      onClick={() => setClaimedMonth(new Set([...claimedMonth, i]))}>
                      Reclamar +{c.reward} XP
                    </Button>
                  ) : (
                    <span className="text-xs font-bold text-white/60">+{c.reward} XP</span>
                  )}
                </div>
                <div className="h-2 bg-black/20 rounded-full overflow-hidden">
                  <div className="h-full rounded-full bg-gradient-to-r from-[#FFC800] to-[#FFD633] transition-all duration-1000"
                    style={{ width: `${pct}%` }} />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="bg-gradient-to-br from-[#2D1B69] to-[#4A2D8A] rounded-3xl p-6 text-white shadow-[0_8px_30px_rgba(45,27,105,0.4)]">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Target className="h-5 w-5 text-[#58CC02]" />
            <h2 className="text-xl font-extrabold">Misiones del día</h2>
          </div>
          <div className="bg-white/20 rounded-full px-3 py-1 text-xs font-bold">
            +{DAILY_MISSIONS.filter((_, i) => claimedDaily.has(i)).reduce((s, m) => s + m.xp, 0)} XP hoy
          </div>
        </div>

        <div className="space-y-3">
          {DAILY_MISSIONS.map((m, i) => {
            const pct = Math.min((m.progress / m.target) * 100, 100);
            const isDone = claimedDaily.has(i);
            return (
              <div key={i} className={cn(
                "rounded-2xl p-4 transition-all",
                isDone ? "bg-[#58CC02]/10 opacity-60" : "bg-white/10"
              )}>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className={cn(
                      "h-12 w-12 rounded-xl flex items-center justify-center text-xl",
                      isDone ? "bg-[#58CC02]/20" : "bg-white/10"
                    )}>
                      {isDone ? <Star className="h-6 w-6 text-[#58CC02] fill-[#58CC02]" /> : <span>{m.icon}</span>}
                    </div>
                    <div>
                      <div className="font-extrabold text-sm">{m.title}</div>
                      <div className="text-xs text-white/60">{m.desc}</div>
                    </div>
                  </div>
                  <div className="text-right">
                    {isDone ? (
                      <div className="text-[#58CC02] text-xs font-extrabold">✓ HECHO</div>
                    ) : pct >= 100 ? (
                      <Button className="bg-[#58CC02] text-white text-xs font-extrabold px-3 py-1 rounded-xl h-auto"
                        onClick={() => setClaimedDaily(new Set([...claimedDaily, i]))}>
                        Reclamar
                      </Button>
                    ) : (
                      <div className="text-[#FFC800] text-xs font-extrabold">+{m.xp} XP</div>
                    )}
                  </div>
                </div>
                {!isDone && (
                  <div className="mt-2">
                    <div className="h-1.5 bg-black/20 rounded-full overflow-hidden">
                      <div className={cn("h-full rounded-full transition-all duration-500", pct >= 100 ? "bg-[#58CC02]" : "bg-[#FFC800]")}
                        style={{ width: `${pct}%` }} />
                    </div>
                    <div className="text-xs text-white/50 mt-1">{m.progress}/{m.target}</div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      <div className="bg-gradient-to-br from-[#1A1A2E] to-[#2D2D5E] rounded-3xl p-6 text-white">
        <div className="flex items-center gap-2 mb-4">
          <Gift className="h-5 w-5 text-[#FFC800]" />
          <h2 className="text-lg font-extrabold">Cofres gratis</h2>
        </div>
        <div className="grid grid-cols-3 gap-3">
          {CHESTS.map((c, i) => (
            <div key={i} className="bg-white/10 rounded-2xl p-4 text-center hover:bg-white/20 transition-all cursor-pointer">
              <div className="text-4xl mb-2">{c.icon}</div>
              <div className="text-xs font-bold text-white/70">{c.tier.charAt(0).toUpperCase() + c.tier.slice(1)}</div>
              <div className="text-[10px] text-white/50">{c.time}h · +{c.xp} XP</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
