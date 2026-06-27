interface XPBarProps {
  current: number;
  max: number;
  level: number;
}

export const XPBar = ({ current, max, level }: XPBarProps) => {
  const pct = Math.min((current / max) * 100, 100);

  return (
    <div className="flex items-center gap-3">
      <div className="flex-1">
        <div className="flex justify-between text-xs font-bold text-gray-500 mb-1">
          <span>Nivel {level}</span>
          <span>{current} / {max} XP</span>
        </div>
        <div className="h-4 bg-gray-200 rounded-full overflow-hidden shadow-inner">
          <div
            className="h-full bg-gradient-to-r from-[#58CC02] to-[#89E219] rounded-full transition-all duration-1000 ease-out shadow-[0_0_10px_rgba(88,204,2,0.4)]"
            style={{ width: `${pct}%` }}
          />
        </div>
      </div>
    </div>
  );
};
