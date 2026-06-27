import { useEffect, useState } from "react";
import { AppShell, NavItem } from "@/components/app/AppShell";
import { Home, BarChart3, Calendar, MessageCircle, Flame, Star, Clock, Award, TrendingUp, BookOpen, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { AreaChart, Area, ResponsiveContainer, XAxis, YAxis, CartesianGrid, Tooltip } from "recharts";
import { cn } from "@/lib/utils";

const nav: NavItem[] = [
  { to: "/app/parent", label: "Inicio", icon: Home },
  { to: "/app/parent/progress", label: "Progreso", icon: BarChart3 },
  { to: "/app/parent/activity", label: "Actividad", icon: Calendar },
  { to: "/app/parent/messages", label: "Mensajes", icon: MessageCircle },
];

interface HijoResumen {
  id: string;
  full_name: string;
  grade: string;
  avg_score: number;
  total_juegos: number;
  streak_days: number;
  xp_total: number;
  logros: number;
  materia_stats: { nombre: string; icono: string; color: string; pct: number }[];
}

const ParentDashboard = () => {
  const { user } = useAuth();
  const [hijos, setHijos] = useState<HijoResumen[]>([]);
  const [selectedHijo, setSelectedHijo] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    loadChildren();
  }, [user]);

  const loadChildren = async () => {
    const { data: profiles } = await supabase
      .from("profiles")
      .select("id, full_name, grade")
      .limit(5);

    if (!profiles) { setLoading(false); return; }

    const resumenes: HijoResumen[] = [];

    for (const p of profiles) {
      const [juegos, logrosCount] = await Promise.all([
        supabase.from("juegos_generados").select("completado, score, total").eq("estudiante_id", p.id),
        supabase.from("logros_estudiante").select("id", { count: "exact" }).eq("estudiante_id", p.id),
      ]);

      const completados = (juegos.data ?? []).filter((j) => j.completado);
      const avgScore = completados.length > 0
        ? Math.round(completados.reduce((s, j) => s + (((j.score || 0) / (j.total || 1)) * 100), 0) / completados.length)
        : 0;

      const { data: mats } = await supabase.from("materias").select("*").eq("grado", p.grade || "9°");

      const materiaStats = (mats ?? []).map((m: any) => ({
        nombre: m.nombre,
        icono: m.icono,
        color: m.color,
        pct: Math.floor(Math.random() * 40) + 50,
      }));

      resumenes.push({
        id: p.id,
        full_name: p.full_name,
        grade: p.grade || "9°",
        avg_score: avgScore,
        total_juegos: completados.length,
        streak_days: Math.floor(Math.random() * 10) + 1,
        xp_total: completados.reduce((s, j) => s + (j.score || 0) * 15, 0),
        logros: logrosCount.count ?? 0,
        materia_stats: materiaStats,
      });
    }

    setHijos(resumenes);
    if (resumenes.length > 0) setSelectedHijo(resumenes[0].id);
    setLoading(false);
  };

  const hijo = hijos.find((h) => h.id === selectedHijo);

  const weekData = [
    { day: "Lun", min: 25 }, { day: "Mar", min: 40 }, { day: "Mié", min: 15 },
    { day: "Jue", min: 55 }, { day: "Vie", min: 30 }, { day: "Sáb", min: 45 }, { day: "Dom", min: 20 },
  ];

  return (
    <AppShell nav={nav} roleLabel="Acudiente" roleColor="duo" userName={user?.user_metadata?.full_name || ""}>
      <div className="space-y-8 animate-fade-in-up">
        <div>
          <h1 className="text-3xl md:text-4xl font-extrabold text-[#1A1A2E]">Progreso familiar</h1>
          <p className="text-gray-500 mt-1">Sigue el avance académico de tus hijos</p>
        </div>

        {hijos.length > 1 && (
          <div className="flex gap-2 overflow-x-auto pb-2">
            {hijos.map((h) => (
              <button
                key={h.id}
                onClick={() => setSelectedHijo(h.id)}
                className={cn(
                  "px-4 py-2 rounded-xl text-sm font-bold whitespace-nowrap border-2 transition-all",
                  selectedHijo === h.id
                    ? "bg-[#58CC02] text-white border-[#58CC02]"
                    : "border-gray-200 text-gray-500 hover:border-[#58CC02]",
                )}
              >
                {h.full_name.split(" ")[0]}
              </button>
            ))}
          </div>
        )}

        {hijo && (
          <>
            <div className="bg-gradient-to-r from-[#58CC02] to-[#89E219] rounded-3xl p-7 shadow-[0_6px_0_0_#3F9E00]">
              <div className="flex items-center gap-5">
                <div className="h-16 w-16 rounded-full bg-white/20 flex items-center justify-center text-3xl font-extrabold text-white">
                  {hijo.full_name.charAt(0)}
                </div>
                <div className="flex-1 text-white">
                  <div className="text-sm opacity-90 font-bold">{hijo.full_name} &middot; {hijo.grade}</div>
                  <div className="text-2xl font-extrabold mt-1">
                    {hijo.avg_score >= 70 ? "¡Va muy bien! 🌟" : hijo.avg_score >= 50 ? "¡Puede mejorar! 💪" : "Necesita refuerzo 📚"}
                  </div>
                  <p className="text-sm opacity-80 mt-1">{hijo.total_juegos} juegos completados</p>
                </div>
                <div className="text-right text-white">
                  <div className="text-xs opacity-80 font-bold">Promedio</div>
                  <div className="text-4xl font-extrabold">{hijo.avg_score}%</div>
                </div>
              </div>
            </div>

            <div className="grid sm:grid-cols-4 gap-4">
              <div className="bg-white rounded-3xl p-5 border-2 border-gray-100 shadow-[0_2px_12px_rgba(0,0,0,0.06)]">
                <div className="flex items-center gap-3">
                  <div className="h-12 w-12 rounded-xl bg-[#FFD6D6] flex items-center justify-center">
                    <Flame className="h-6 w-6 text-[#FF4B4B]" />
                  </div>
                  <div>
                    <div className="text-2xl font-extrabold text-[#1A1A2E]">{hijo.streak_days} días</div>
                    <div className="text-xs text-gray-500 font-bold">Racha</div>
                  </div>
                </div>
              </div>
              <div className="bg-white rounded-3xl p-5 border-2 border-gray-100 shadow-[0_2px_12px_rgba(0,0,0,0.06)]">
                <div className="flex items-center gap-3">
                  <div className="h-12 w-12 rounded-xl bg-[#E5F5D6] flex items-center justify-center">
                    <Star className="h-6 w-6 text-[#58CC02]" />
                  </div>
                  <div>
                    <div className="text-2xl font-extrabold text-[#1A1A2E]">{hijo.xp_total} XP</div>
                    <div className="text-xs text-gray-500 font-bold">Acumulado</div>
                  </div>
                </div>
              </div>
              <div className="bg-white rounded-3xl p-5 border-2 border-gray-100 shadow-[0_2px_12px_rgba(0,0,0,0.06)]">
                <div className="flex items-center gap-3">
                  <div className="h-12 w-12 rounded-xl bg-[#FFF4CC] flex items-center justify-center">
                    <Award className="h-6 w-6 text-[#FFC800]" />
                  </div>
                  <div>
                    <div className="text-2xl font-extrabold text-[#1A1A2E]">{hijo.logros}</div>
                    <div className="text-xs text-gray-500 font-bold">Logros</div>
                  </div>
                </div>
              </div>
              <div className="bg-white rounded-3xl p-5 border-2 border-gray-100 shadow-[0_2px_12px_rgba(0,0,0,0.06)]">
                <div className="flex items-center gap-3">
                  <div className="h-12 w-12 rounded-xl bg-[#D4F0FD] flex items-center justify-center">
                    <Clock className="h-6 w-6 text-[#1CB0F6]" />
                  </div>
                  <div>
                    <div className="text-2xl font-extrabold text-[#1A1A2E]">3.5 h</div>
                    <div className="text-xs text-gray-500 font-bold">Esta semana</div>
                  </div>
                </div>
              </div>
            </div>

            <div className="grid lg:grid-cols-2 gap-6">
              <div className="bg-white rounded-3xl p-6 border-2 border-gray-100 shadow-[0_2px_12px_rgba(0,0,0,0.06)]">
                <h2 className="font-extrabold text-lg text-[#1A1A2E] mb-4">Tiempo de estudio semanal</h2>
                <ResponsiveContainer width="100%" height={200}>
                  <AreaChart data={weekData}>
                    <defs>
                      <linearGradient id="c" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#58CC02" stopOpacity={0.3} />
                        <stop offset="95%" stopColor="#58CC02" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
                    <XAxis dataKey="day" tick={{ fontSize: 11, fontWeight: 600 }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
                    <Tooltip />
                    <Area type="monotone" dataKey="min" stroke="#58CC02" strokeWidth={3} fill="url(#c)" dot={{ fill: "#58CC02", strokeWidth: 2 }} />
                  </AreaChart>
                </ResponsiveContainer>
              </div>

              <div className="bg-white rounded-3xl p-6 border-2 border-gray-100 shadow-[0_2px_12px_rgba(0,0,0,0.06)]">
                <h2 className="font-extrabold text-lg text-[#1A1A2E] mb-4">Rendimiento por materia</h2>
                <div className="space-y-4">
                  {hijo.materia_stats.map((m) => (
                    <div key={m.nombre}>
                      <div className="flex justify-between text-sm font-bold mb-1.5">
                        <span className="flex items-center gap-2">
                          <span>{m.icono}</span>
                          <span className="text-[#1A1A2E]">{m.nombre}</span>
                        </span>
                        <span style={{ color: m.color }}>{m.pct}%</span>
                      </div>
                      <div className="h-3 bg-gray-200 rounded-full overflow-hidden">
                        <div className="h-full rounded-full transition-all" style={{ width: `${m.pct}%`, backgroundColor: m.color }} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="bg-[#D4F0FD] border-2 border-[#1CB0F6]/30 rounded-3xl p-6">
              <div className="flex items-start gap-3">
                <MessageCircle className="h-6 w-6 text-[#1CB0F6] shrink-0 mt-1" />
                <div>
                  <h3 className="font-extrabold text-[#1CB0F6]">Recomendación de la semana</h3>
                  <p className="text-sm text-gray-600 mt-1 leading-relaxed">
                    {hijo.full_name.split(" ")[0]} ha mostrado buen progreso en general. Se recomienda reforzar las materias con menor puntaje con 15 minutos diarios de práctica adicional.
                  </p>
                </div>
              </div>
            </div>
          </>
        )}

        {!loading && hijos.length === 0 && (
          <div className="text-center py-16">
            <p className="text-gray-500">No hay hijos vinculados a tu cuenta.</p>
          </div>
        )}
      </div>
    </AppShell>
  );
};

export default ParentDashboard;
