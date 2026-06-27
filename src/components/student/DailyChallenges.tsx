import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Zap, CheckCircle, Circle } from "lucide-react";
import { cn } from "@/lib/utils";

interface Challenge {
  id: string;
  title: string;
  description: string | null;
  xp_reward: number;
  requirement_type: string;
  requirement_count: number;
  icon: string;
}

interface StudentChallenge {
  id: string;
  challenge_id: string;
  progress: number;
  completed: boolean;
  claimed: boolean;
}

interface DailyChallengesProps {
  userId: string;
}

export const DailyChallenges = ({ userId }: DailyChallengesProps) => {
  const [challenges, setChallenges] = useState<Challenge[]>([]);
  const [progress, setProgress] = useState<Map<string, StudentChallenge>>(new Map());

  useEffect(() => {
    supabase.from("daily_challenges").select("*").eq("active", true).then(({ data }) => {
      setChallenges((data ?? []) as Challenge[]);
    });
    if (!userId) return;
    const today = new Date().toISOString().split("T")[0];
    supabase
      .from("student_challenges")
      .select("*")
      .eq("student_id", userId)
      .eq("challenge_date", today)
      .then(({ data }) => {
        const map = new Map<string, StudentChallenge>();
        (data ?? []).forEach((sc) => map.set(sc.challenge_id, sc as StudentChallenge));
        setProgress(map);
      });
  }, [userId]);

  const claimReward = async (c: Challenge) => {
    const existing = progress.get(c.id);
    if (!existing || !existing.completed || existing.claimed) return;

    const { error } = await supabase
      .from("student_challenges")
      .update({ claimed: true })
      .eq("id", existing.id);

    if (error) return;

    const { data: profile } = await supabase
      .from("profiles")
      .select("xp")
      .eq("id", userId)
      .single();

    if (profile) {
      await supabase
        .from("profiles")
        .update({ xp: (profile.xp || 0) + c.xp_reward })
        .eq("id", userId);
    }

    setProgress((prev) => {
      const next = new Map(prev);
      next.set(c.id, { ...existing, claimed: true });
      return next;
    });
  };

  if (challenges.length === 0) return null;

  return (
    <div className="bg-white rounded-3xl border-2 border-gray-100 shadow-[0_2px_12px_rgba(0,0,0,0.06)] p-5">
      <div className="flex items-center gap-2 mb-4">
        <Zap className="h-5 w-5 text-[#FFC800]" />
        <h3 className="font-extrabold text-sm text-gray-400 uppercase tracking-wider">Desafíos diarios</h3>
      </div>
      <div className="space-y-3">
        {challenges.map((c) => {
          const p = progress.get(c.id);
          const prog = p?.progress ?? 0;
          const completed = p?.completed ?? false;
          const claimed = p?.claimed ?? false;
          const pct = Math.min((prog / c.requirement_count) * 100, 100);

          return (
            <div key={c.id} className={cn(
              "rounded-2xl border-2 p-4 transition-all",
              completed && !claimed ? "border-[#58CC02] bg-[#E5F5D6]" :
              claimed ? "border-gray-200 bg-gray-50 opacity-60" : "border-gray-100 bg-gray-50"
            )}>
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-3">
                  <span className="text-2xl">{c.icon}</span>
                  <div>
                    <div className={cn("font-extrabold text-sm", claimed ? "text-gray-400" : "text-[#1A1A2E]")}>
                      {c.title}
                    </div>
                    {c.description && (
                      <div className="text-xs text-gray-500 mt-0.5">{c.description}</div>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  {claimed ? (
                    <CheckCircle className="h-5 w-5 text-[#58CC02]" />
                  ) : completed ? (
                    <button onClick={() => claimReward(c)}
                      className="bg-[#58CC02] text-white text-xs font-extrabold px-3 py-1.5 rounded-xl hover:bg-[#3F9E00] transition-all active:translate-y-0.5">
                      Reclamar +{c.xp_reward}
                    </button>
                  ) : (
                    <Circle className="h-5 w-5 text-gray-300" />
                  )}
                </div>
              </div>
              {!claimed && (
                <div className="mt-2">
                  <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                    <div className={cn("h-full rounded-full transition-all", completed ? "bg-[#58CC02]" : "bg-[#FFC800]")}
                      style={{ width: `${pct}%` }} />
                  </div>
                  <div className="text-xs text-gray-400 mt-1 font-bold">
                    {prog}/{c.requirement_count}
                    {c.requirement_type === "games" ? " juegos" :
                     c.requirement_type === "subject_games" ? " respuestas" :
                     c.requirement_type === "perfect_score" ? " juego perfecto" :
                     c.requirement_type === "streak" ? " seguidos" : ""}
                    {!completed && ` · +${c.xp_reward} XP`}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
