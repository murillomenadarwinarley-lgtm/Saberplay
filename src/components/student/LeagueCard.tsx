import { TrendingUp, Trophy } from "lucide-react";
import { cn } from "@/lib/utils";

const TIERS = [
  { key: "diamante", label: "Diamante", color: "text-[#00BFFF]", bg: "bg-[#E0F7FF]", border: "border-[#00BFFF]", icon: "💎" },
  { key: "perla", label: "Perla", color: "text-[#FF69B4]", bg: "bg-[#FFF0F5]", border: "border-[#FF69B4]", icon: "🦪" },
  { key: "oro", label: "Oro", color: "text-[#FFC800]", bg: "bg-[#FFF4CC]", border: "border-[#FFC800]", icon: "🥇" },
  { key: "plata", label: "Plata", color: "text-[#A0A0A0]", bg: "bg-[#F0F0F0]", border: "border-[#A0A0A0]", icon: "🥈" },
  { key: "bronce", label: "Bronce", color: "text-[#CD7F32]", bg: "bg-[#FFF0E0]", border: "border-[#CD7F32]", icon: "🥉" },
];

interface LeagueCardProps {
  tier: string;
  division: number;
  xpThisWeek: number;
  xpToNext: number;
  rank?: number;
  totalParticipants?: number;
}

export const LeagueCard = ({ tier, division, xpThisWeek, xpToNext, rank, totalParticipants }: LeagueCardProps) => {
  const t = TIERS.find((t) => t.key === tier) || TIERS[4];
  const progress = Math.min((xpThisWeek / (xpThisWeek + xpToNext)) * 100, 100);

  const currentIdx = TIERS.findIndex((t) => t.key === tier);
  const nextTier = currentIdx > 0 ? TIERS[currentIdx - 1] : null;

  return (
    <div className={cn("bg-white rounded-3xl border-2 shadow-[0_2px_12px_rgba(0,0,0,0.06)] p-5", t.border)}>
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <Trophy className={cn("h-5 w-5", t.color)} />
          <h3 className="font-extrabold text-sm text-gray-400 uppercase tracking-wider">Liga</h3>
        </div>
        <div className={cn("text-xl", t.color)}>{t.icon}</div>
      </div>

      <div className="text-center mb-4">
        <div className={cn("text-2xl font-extrabold", t.color)}>{t.label} {division === 1 ? "I" : division === 2 ? "II" : "III"}</div>
        {rank && totalParticipants && (
          <div className="text-xs text-gray-400 mt-1">#{rank} de {totalParticipants} participantes</div>
        )}
      </div>

      {nextTier && (
        <div>
          <div className="flex justify-between text-xs font-bold text-gray-500 mb-1">
            <span>XP esta semana</span>
            <span>{xpThisWeek} / {xpThisWeek + xpToNext} XP</span>
          </div>
          <div className="h-3 bg-gray-200 rounded-full overflow-hidden shadow-inner">
            <div className={cn("h-full rounded-full transition-all duration-1000", t.bg)}
              style={{ width: `${progress}%` }} />
          </div>
          <div className="flex items-center gap-1 mt-2 text-xs text-gray-400">
            <TrendingUp className="h-3 w-3" />
            <span>{xpToNext} XP para {nextTier.label}</span>
          </div>
        </div>
      )}
    </div>
  );
};
