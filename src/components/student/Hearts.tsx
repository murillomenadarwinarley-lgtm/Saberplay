import { Heart } from "lucide-react";

interface HeartsProps {
  lives: number;
  max?: number;
}

export const Hearts = ({ lives, max = 5 }: HeartsProps) => (
  <div className="flex items-center gap-1">
    {Array.from({ length: max }).map((_, i) => (
      <Heart
        key={i}
        className={`h-6 w-6 transition-all duration-300 ${
          i < lives
            ? "text-[#FF4B4B] fill-[#FF4B4B] drop-shadow-[0_2px_2px_rgba(255,75,75,0.3)]"
            : "text-gray-200 fill-gray-200"
        }`}
      />
    ))}
  </div>
);
