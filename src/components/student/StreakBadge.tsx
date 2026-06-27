import { Flame } from "lucide-react";

interface StreakBadgeProps {
  days: number;
}

export const StreakBadge = ({ days }: StreakBadgeProps) => (
  <div className="flex items-center gap-2 bg-gradient-to-r from-orange-50 to-yellow-50 border-2 border-[#FFC800] rounded-2xl px-4 py-2 shadow-[0_2px_8px_rgba(255,200,0,0.2)]">
    <Flame className={`h-7 w-7 ${days > 0 ? "text-[#FF4B4B]" : "text-gray-300"}`} />
    <div>
      <div className="text-xs text-gray-500 font-bold">Racha</div>
      <div className="text-xl font-extrabold text-[#FF4B4B]">{days} d&iacute;as</div>
    </div>
  </div>
);
