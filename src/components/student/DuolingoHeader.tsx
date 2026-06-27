import { Flame, Gem, Heart, Zap, Trophy } from "lucide-react";
import mascot from "@/assets/mascot-jaguar.png";

interface DuolingoHeaderProps {
  streakDays: number;
  gems: number;
  hearts: number;
  maxHearts: number;
  energy: number;
  userName: string;
}

export const DuolingoHeader = ({ streakDays, gems, hearts, maxHearts, energy, userName }: DuolingoHeaderProps) => (
  <div className="bg-[#1A1A2E] rounded-3xl p-4 shadow-[0_4px_20px_rgba(0,0,0,0.3)] mb-6">
    <div className="flex items-center justify-between">
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-1.5 bg-white/10 rounded-full px-3 py-1.5">
          <span className="text-lg">🇨🇴</span>
          <span className="text-white text-xs font-bold truncate max-w-[80px] sm:max-w-none">
            {userName.split(" ")[0]}
          </span>
        </div>
      </div>

      <div className="flex items-center gap-1 sm:gap-3">
        <div className="flex items-center gap-1 bg-[#FF4B4B]/20 rounded-full px-2.5 py-1.5">
          <Flame className="h-4 w-4 text-[#FF4B4B]" />
          <span className="text-white text-xs font-extrabold">{streakDays}</span>
        </div>
        <div className="flex items-center gap-1 bg-[#1CB0F6]/20 rounded-full px-2.5 py-1.5">
          <Gem className="h-4 w-4 text-[#1CB0F6]" />
          <span className="text-white text-xs font-extrabold">{gems}</span>
        </div>
        <div className="flex items-center gap-1 bg-[#FF4B4B]/20 rounded-full px-2.5 py-1.5">
          <Heart className="h-4 w-4 text-[#FF4B4B] fill-[#FF4B4B]" />
          <span className="text-white text-xs font-extrabold">{hearts}/{maxHearts}</span>
        </div>
        <div className="flex items-center gap-1 bg-[#FFC800]/20 rounded-full px-2.5 py-1.5">
          <Zap className="h-4 w-4 text-[#FFC800]" />
          <span className="text-white text-xs font-extrabold">{energy}</span>
        </div>
        <img src={mascot} alt="Saberito" className="h-8 w-8 drop-shadow-lg hidden sm:block" />
      </div>
    </div>
  </div>
);
