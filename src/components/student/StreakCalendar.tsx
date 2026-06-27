import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Flame, ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

interface StreakCalendarProps {
  userId: string;
  streakDays: number;
}

const DAYS = ["D", "L", "M", "M", "J", "V", "S"];

export const StreakCalendar = ({ userId, streakDays }: StreakCalendarProps) => {
  const now = new Date();
  const [year, setYear] = useState(now.getFullYear());
  const [month, setMonth] = useState(now.getMonth());
  const [activeDays, setActiveDays] = useState<Set<string>>(new Set());

  useEffect(() => {
    if (!userId) return;
    const start = new Date(year, month, 1).toISOString().split("T")[0];
    const end = new Date(year, month + 1, 0).toISOString().split("T")[0];
    supabase
      .from("daily_activity")
      .select("activity_date")
      .eq("user_id", userId)
      .gte("activity_date", start)
      .lte("activity_date", end)
      .then(({ data }) => {
        setActiveDays(new Set((data ?? []).map((d) => d.activity_date)));
      });
  }, [userId, year, month]);

  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstDay = new Date(year, month, 1).getDay();
  const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;

  const prevMonth = () => {
    if (month === 0) { setYear((y) => y - 1); setMonth(11); }
    else setMonth((m) => m - 1);
  };
  const nextMonth = () => {
    if (month === 11) { setYear((y) => y + 1); setMonth(0); }
    else setMonth((m) => m + 1);
  };

  const monthNames = ["Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio", "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre"];

  const cells: React.ReactNode[] = [];
  for (let i = 0; i < firstDay; i++) cells.push(<div key={`empty-${i}`} />);
  for (let d = 1; d <= daysInMonth; d++) {
    const dateStr = `${year}-${String(month + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
    const isActive = activeDays.has(dateStr);
    const isToday = dateStr === today;
    const isFuture = dateStr > today;
    cells.push(
      <div key={d} className="flex justify-center">
        <div className={cn(
          "h-8 w-8 rounded-full flex items-center justify-center text-xs font-bold transition-all",
          isActive && !isFuture && "bg-[#FF4B4B] text-white shadow-[0_2px_4px_rgba(255,75,75,0.3)]",
          isToday && !isActive && "border-2 border-[#FFC800] text-[#FFC800]",
          !isActive && !isToday && !isFuture && "text-gray-400",
          isFuture && "text-gray-200",
        )}>
          {d}
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-3xl border-2 border-gray-100 shadow-[0_2px_12px_rgba(0,0,0,0.06)] p-5">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <Flame className="h-5 w-5 text-[#FF4B4B]" />
          <h3 className="font-extrabold text-sm text-gray-400 uppercase tracking-wider">Racha</h3>
        </div>
        <div className="flex items-center gap-1">
          <button onClick={prevMonth} className="h-6 w-6 rounded-full hover:bg-gray-100 flex items-center justify-center">
            <ChevronLeft className="h-4 w-4 text-gray-400" />
          </button>
          <span className="text-xs font-bold text-gray-500 w-24 text-center">{monthNames[month]} {year}</span>
          <button onClick={nextMonth} className="h-6 w-6 rounded-full hover:bg-gray-100 flex items-center justify-center">
            <ChevronRight className="h-4 w-4 text-gray-400" />
          </button>
        </div>
      </div>
      <div className="text-center mb-3">
        <span className="text-2xl font-extrabold text-[#FF4B4B]">{streakDays}</span>
        <span className="text-sm text-gray-400 ml-1">días seguidos</span>
      </div>
      <div className="grid grid-cols-7 gap-1">
        {DAYS.map((d) => (
          <div key={d} className="text-center text-xs font-bold text-gray-400 h-6 flex items-center justify-center">{d}</div>
        ))}
        {cells}
      </div>
    </div>
  );
};
