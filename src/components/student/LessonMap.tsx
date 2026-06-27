import { Check, Lock, Star, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

interface LessonNode {
  id: string;
  title: string;
  dba: string;
  skill: string;
  completed: boolean;
  unlocked: boolean;
  stars: number;
  xp: number;
}

interface LessonMapProps {
  nodes: LessonNode[];
  onSelect: (id: string) => void;
}

const skillColors: Record<string, { bg: string; border: string; text: string; icon: string }> = {
  reading: { bg: "bg-[#E5F5D6]", border: "border-[#58CC02]", text: "text-[#58CC02]", icon: "📖" },
  listening: { bg: "bg-[#D4F0FD]", border: "border-[#1CB0F6]", text: "text-[#1CB0F6]", icon: "🎧" },
  speaking: { bg: "bg-[#FFD6D6]", border: "border-[#FF4B4B]", text: "text-[#FF4B4B]", icon: "🗣️" },
  writing: { bg: "bg-[#FFF4CC]", border: "border-[#FFC800]", text: "text-[#FFC800]", icon: "✍️" },
};

export const LessonMap = ({ nodes, onSelect }: LessonMapProps) => {
  return (
    <div className="relative py-8">
      <div className="flex flex-col items-center gap-2">
        {nodes.map((node, i) => {
          const colors = skillColors[node.skill] || skillColors.reading;
          const isFirst = i === 0;
          const isLast = i === nodes.length - 1;

          return (
            <div key={node.id} className="flex flex-col items-center">
              {!isFirst && (
                <div className={cn(
                  "w-1.5 h-10 rounded-full",
                  node.completed || node.unlocked ? "bg-[#58CC02]" : "bg-gray-200"
                )} />
              )}
              <button
                onClick={() => node.unlocked && onSelect(node.id)}
                disabled={!node.unlocked}
                className={cn(
                  "relative group flex items-center gap-4 w-full max-w-md px-6 py-5 rounded-2xl border-2 transition-all duration-300",
                  node.completed && `${colors.bg} ${colors.border} opacity-80`,
                  node.unlocked && !node.completed && "bg-white border-[#58CC02] shadow-[0_4px_0_0_#3F9E00] hover:-translate-y-1 hover:shadow-[0_6px_0_0_#3F9E00] cursor-pointer active:translate-y-1 active:shadow-none",
                  !node.unlocked && "bg-gray-50 border-gray-200 opacity-60 cursor-not-allowed",
                )}
                style={{ animationDelay: `${i * 0.1}s` }}
              >
                <div className={cn(
                  "h-14 w-14 rounded-xl flex items-center justify-center text-2xl shrink-0",
                  node.completed ? colors.bg : node.unlocked ? colors.bg : "bg-gray-100"
                )}>
                  {node.completed ? (
                    <div className="relative">
                      <span>{colors.icon}</span>
                      <div className="absolute -top-1 -right-1 h-5 w-5 rounded-full bg-[#58CC02] flex items-center justify-center">
                        <Check className="h-3 w-3 text-white" />
                      </div>
                    </div>
                  ) : node.unlocked ? (
                    <span>{colors.icon}</span>
                  ) : (
                    <Lock className="h-6 w-6 text-gray-300" />
                  )}
                </div>
                <div className="flex-1 text-left">
                  <div className={cn(
                    "text-sm font-bold",
                    node.completed ? colors.text : node.unlocked ? "text-[#58CC02]" : "text-gray-400"
                  )}>
                    {node.dba}
                  </div>
                  <div className={cn(
                    "font-extrabold text-base",
                    node.unlocked ? "text-[#1A1A2E]" : "text-gray-400"
                  )}>
                    {node.title}
                  </div>
                  <div className="flex items-center gap-2 mt-1">
                    {[1, 2, 3].map((s) => (
                      <Star
                        key={s}
                        className={cn(
                          "h-3.5 w-3.5",
                          s <= node.stars ? "text-[#FFC800] fill-[#FFC800]" : "text-gray-200"
                        )}
                      />
                    ))}
                    <span className="text-xs text-gray-400 ml-1">+{node.xp} XP</span>
                  </div>
                </div>
                {node.unlocked && !node.completed && (
                  <ChevronRight className="h-5 w-5 text-[#58CC02] animate-pulse" />
                )}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
};
