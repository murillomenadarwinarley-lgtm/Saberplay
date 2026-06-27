import { Trophy, Crown, Timer, TrendingUp, TrendingDown, Medal } from "lucide-react";
import { cn } from "@/lib/utils";
import mascot from "@/assets/mascot-jaguar.png";

const TIERS = [
  { key: "obsidiana", label: "Obsidiana", color: "text-[#4A0E4E]", bg: "bg-[#1A0A1E]", border: "border-[#4A0E4E]", icon: "🪨" },
  { key: "diamante", label: "Diamante", color: "text-[#00BFFF]", bg: "bg-[#001A24]", border: "border-[#00BFFF]", icon: "💎" },
  { key: "perla", label: "Perla", color: "text-[#FF69B4]", bg: "bg-[#1A0010]", border: "border-[#FF69B4]", icon: "🦪" },
  { key: "oro", label: "Oro", color: "text-[#FFC800]", bg: "bg-[#1A1400]", border: "border-[#FFC800]", icon: "🥇" },
  { key: "plata", label: "Plata", color: "text-[#A0A0A0]", bg: "bg-[#1A1A1A]", border: "border-[#A0A0A0]", icon: "🥈" },
  { key: "bronce", label: "Bronce", color: "text-[#CD7F32]", bg: "bg-[#1A0E00]", border: "border-[#CD7F32]", icon: "🥉" },
];

interface LeagueViewProps {
  tier: string;
  division: number;
  xpThisWeek: number;
}

const MOCK_PARTICIPANTS = Array.from({ length: 30 }, (_, i) => ({
  id: i + 1,
  name: ["Sofía", "Mateo", "Valentina", "Santiago", "Isabella", "Sebastián", "Camila", "Benjamín", "Mariana", "Lucas",
         "Gabriela", "Daniel", "Salomé", "Julián", "Valeria", "Samuel", "Laura", "Diego", "Lucía", "Andrés",
         "Emma", "Felipe", "María José", "Emilio", "Antonella", "Simón", "Ximena", "Tomás", "Ana Sofía", "Maximiliano"][i],
  xp: Math.floor(5000 - i * 160 + Math.random() * 100),
  avatar: i % 5 === 0 ? mascot : undefined,
}));

export const LeagueView = ({ tier, division, xpThisWeek }: LeagueViewProps) => {
  const t = TIERS.find((t) => t.key === tier) || TIERS[5];
  const sorted = [...MOCK_PARTICIPANTS].sort((a, b) => b.xp - a.xp);
  const top3 = sorted.slice(0, 3);
  const rest = sorted.slice(3);
  const userRank = 7;
  const user = sorted[userRank - 1];

  const hoursLeft = 47;
  const minsLeft = 23;

  return (
    <div className="bg-[#1A1A2E] rounded-3xl p-6 text-white">
      <div className="flex items-center justify-between mb-6">
        <div>
          <div className="flex items-center gap-2">
            <Trophy className={cn("h-6 w-6", t.color)} />
            <h2 className="text-2xl font-extrabold">{t.label} {division === 1 ? "I" : division === 2 ? "II" : "III"}</h2>
          </div>
          <p className="text-gray-400 text-sm mt-1">Tu liga semanal</p>
        </div>
        <div className="flex items-center gap-2 bg-white/10 rounded-full px-4 py-2">
          <Timer className="h-4 w-4 text-[#FFC800]" />
          <span className="text-sm font-bold">{hoursLeft}h {minsLeft}m</span>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-4 mb-8">
        {top3.map((p, i) => (
          <div key={p.id} className={cn(
            "text-center p-4 rounded-2xl border-2 relative",
            i === 0 ? "bg-[#FFC800]/10 border-[#FFC800] -mt-4" :
            i === 1 ? "bg-[#A0A0A0]/10 border-[#A0A0A0]" :
            "bg-[#CD7F32]/10 border-[#CD7F32]"
          )}>
            {i === 0 && <Crown className="h-6 w-6 text-[#FFC800] mx-auto -mt-8" />}
            <div className={cn(
              "h-12 w-12 rounded-full mx-auto flex items-center justify-center text-xl border-2 mb-2",
              i === 0 ? "border-[#FFC800] bg-[#FFC800]/20" :
              i === 1 ? "border-[#A0A0A0] bg-[#A0A0A0]/20" :
              "border-[#CD7F32] bg-[#CD7F32]/20"
            )}>
              {p.avatar ? <img src={p.avatar} className="h-10 w-10 rounded-full" /> : p.name[0]}
            </div>
            <div className="font-extrabold text-sm truncate">{p.name}</div>
            <div className="text-xs text-gray-400">{p.xp.toLocaleString()} XP</div>
            <div className={cn(
              "text-xs font-extrabold mt-1",
              i === 0 ? "text-[#FFC800]" : i === 1 ? "text-[#A0A0A0]" : "text-[#CD7F32]"
            )}>
              #{i + 1}
            </div>
          </div>
        ))}
      </div>

      <div className="mb-4">
        <div className="flex items-center justify-between bg-gradient-to-r from-[#58CC02]/20 to-[#58CC02]/5 rounded-2xl p-4 border border-[#58CC02]/30">
          <div className="flex items-center gap-3">
            <img src={mascot} alt="Tú" className="h-10 w-10 rounded-full border-2 border-[#58CC02]" />
            <div>
              <div className="font-extrabold">{user?.name || "Tú"}</div>
              <div className="text-sm text-gray-400">{xpThisWeek.toLocaleString()} XP esta semana</div>
            </div>
          </div>
          <div className={cn(
            "text-2xl font-extrabold",
            userRank <= 10 ? "text-[#58CC02]" : userRank > 20 ? "text-[#FF4B4B]" : "text-[#FFC800]"
          )}>
            #{userRank}
          </div>
        </div>
      </div>

      <div className="space-y-1 mb-4">
        {rest.slice(0, 15).map((p) => {
          const isUser = p.id === user?.id;
          return (
            <div key={p.id} className={cn(
              "flex items-center justify-between py-2 px-3 rounded-xl transition-all",
              isUser ? "bg-[#58CC02]/10 border border-[#58CC02]/30" : "hover:bg-white/5"
            )}>
              <div className="flex items-center gap-3">
                <span className={cn(
                  "text-xs font-bold w-6 text-center",
                  p.id <= 3 ? "text-[#FFC800]" : "text-gray-500"
                )}>
                  {p.id <= 10 ? `#${p.id}` : p.id}
                </span>
                <div className={cn(
                  "h-8 w-8 rounded-full flex items-center justify-center text-sm border",
                  isUser ? "border-[#58CC02] bg-[#58CC02]/20" : "border-gray-700 bg-gray-800"
                )}>
                  {p.avatar ? <img src={p.avatar} className="h-7 w-7 rounded-full" /> : p.name[0]}
                </div>
                <div>
                  <div className={cn("font-bold text-sm", isUser && "text-[#58CC02]")}>{p.name}</div>
                  <div className="text-xs text-gray-500">{p.xp.toLocaleString()} XP</div>
                </div>
              </div>
              <div className="flex items-center gap-2">
                {p.id <= 3 && <Medal className={cn("h-4 w-4", p.id === 1 ? "text-[#FFC800]" : p.id === 2 ? "text-gray-400" : "text-[#CD7F32]")} />}
                {p.id >= 28 && <TrendingDown className="h-4 w-4 text-[#FF4B4B]" />}
                {p.id >= 3 && p.id <= 5 && <TrendingUp className="h-4 w-4 text-[#58CC02]" />}
              </div>
            </div>
          );
        })}
      </div>

      <div className="flex gap-3">
        <div className="flex-1 bg-[#58CC02]/10 rounded-2xl p-3 border border-[#58CC02]/30 text-center">
          <TrendingUp className="h-5 w-5 text-[#58CC02] mx-auto mb-1" />
          <div className="text-xs font-bold text-[#58CC02]">Zona de ascenso</div>
          <div className="text-xs text-gray-400">Top 10</div>
        </div>
        <div className="flex-1 bg-[#FF4B4B]/10 rounded-2xl p-3 border border-[#FF4B4B]/30 text-center">
          <TrendingDown className="h-5 w-5 text-[#FF4B4B] mx-auto mb-1" />
          <div className="text-xs font-bold text-[#FF4B4B]">Zona de descenso</div>
          <div className="text-xs text-gray-400">Últimos 5</div>
        </div>
      </div>
    </div>
  );
};
