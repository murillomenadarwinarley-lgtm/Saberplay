import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { AppShell, NavItem } from "@/components/app/AppShell";
import { Home, Gamepad2, Trophy, Target, Star, Zap, Share2, Copy, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";

const nav: NavItem[] = [
  { to: "/app/student", label: "Inicio", icon: Home },
  { to: "/app/student/play", label: "Jugar", icon: Gamepad2 },
  { to: "/app/student/progress", label: "Progreso", icon: Target },
  { to: "/app/student/rewards", label: "Logros", icon: Trophy },
];

interface ResultState {
  score: number;
  total: number;
  percentage: number;
  stars: number;
  materia: string;
  tipo: string;
}

const Results = () => {
  const { state } = useLocation() as { state: ResultState | null };
  const navigate = useNavigate();
  const [copied, setCopied] = useState(false);

  if (!state) {
    return (
      <AppShell nav={nav} roleLabel="Estudiante" roleColor="duo" userName="">
        <div className="max-w-3xl mx-auto text-center py-20 space-y-4 animate-fade-in-up">
          <h2 className="text-2xl font-extrabold text-[#1A1A2E]">No hay resultados</h2>
          <p className="text-gray-500">Completa un juego para ver tus resultados.</p>
          <Button onClick={() => navigate("/app/student")} className="bg-[#58CC02] hover:bg-[#3F9E00] shadow-[0_4px_0_0_#3F9E00] active:translate-y-1 active:shadow-none">
            Volver al dashboard
          </Button>
        </div>
      </AppShell>
    );
  }

  const { score, total, percentage, stars, materia, tipo } = state;
  const xpGained = score * 15;

  const handleShare = async () => {
    const text = `🎯 ${materia} - ¡Obtuve ${score}/${total} (${percentage}%) en SaberPlay! ${"⭐".repeat(stars)} +${xpGained} XP 🚀`;
    if (navigator.share) {
      try { await navigator.share({ title: "SaberPlay", text }); } catch {}
    } else {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <AppShell nav={nav} roleLabel="Estudiante" roleColor="duo" userName="">
      <div className="max-w-3xl mx-auto space-y-6 animate-fade-in-up text-center">
        <div className={`rounded-3xl p-8 shadow-[0_6px_0_0] ${
          percentage >= 70
            ? "bg-gradient-to-r from-[#FFC800] to-[#FFD633] text-[#3C3C3C] shadow-[#D4A300]"
            : percentage >= 40
              ? "bg-gradient-to-r from-[#1CB0F6] to-[#4DC4F9] text-white shadow-[#0D8EC4]"
              : "bg-gradient-to-r from-[#FF4B4B] to-[#FF7373] text-white shadow-[#CC1F1F]"
        }`}>
          <div className="text-6xl mb-3 animate-bounce-in">
            {percentage >= 90 ? "🏆" : percentage >= 70 ? "🎉" : percentage >= 40 ? "👍" : "💪"}
          </div>
          <h1 className="text-3xl md:text-4xl font-extrabold">
            {percentage >= 90 ? "¡Increíble!" : percentage >= 70 ? "¡Buen trabajo!" : percentage >= 40 ? "¡Vamos!" : "Sigue practicando"}
          </h1>

          <div className="flex items-center justify-center gap-1 mt-4">
            {materia && <span className="text-3xl">{materia.includes("Ingl") ? "🇬🇧" : materia.includes("Mate") ? "🔢" : materia.includes("Leng") ? "📖" : materia.includes("Cien") ? "🔬" : "📚"}</span>}
            <span className="text-lg font-bold opacity-80">{materia}</span>
          </div>

          <div className="mt-6 flex items-center justify-center gap-2">
            {[1, 2, 3].map((s) => (
              <Star key={s} className={`h-10 w-10 md:h-14 md:w-14 animate-bounce-in ${
                s <= stars ? "text-[#FFC800] fill-[#FFC800] drop-shadow-[0_2px_4px_rgba(255,200,0,0.4)]" : "text-white/30"
              }`} style={{ animationDelay: `${s * 0.15}s` }} />
            ))}
          </div>

          <div className="mt-4">
            <span className="text-6xl font-extrabold">{score}</span>
            <span className="text-3xl font-bold opacity-70">/{total}</span>
          </div>
          <div className="mt-2 opacity-80 font-bold">({percentage}%)</div>

          <div className="mt-6 flex items-center justify-center gap-6 text-sm font-bold">
            <span className="flex items-center gap-1"><Zap className="h-4 w-4" /> +{xpGained} XP</span>
            <span className="text-xs opacity-70">{tipo === "quiz" ? "Opción múltiple" : tipo === "flashcards" ? "Flashcards" : tipo === "dragdrop" ? "Arrastrar" : tipo === "fillblank" ? "Completar" : tipo === "orderwords" ? "Ordenar" : tipo === "matchcolumns" ? "Relacionar" : tipo === "truefalse" ? "V/F" : tipo}</span>
          </div>
        </div>

        <div className="flex flex-wrap gap-3 justify-center">
          <Button
            onClick={handleShare}
            variant="outline"
            size="lg"
            className="border-2 border-gray-200 font-bold rounded-2xl hover:border-[#58CC02] hover:text-[#58CC02]"
          >
            {copied ? <><Copy className="h-5 w-5 mr-2" /> ¡Copiado!</> : <><Share2 className="h-5 w-5 mr-2" /> Compartir</>}
          </Button>
          <Button
            onClick={() => navigate("/app/student")}
            size="lg"
            className="bg-[#58CC02] hover:bg-[#3F9E00] shadow-[0_4px_0_0_#3F9E00] active:translate-y-1 active:shadow-none rounded-2xl font-bold"
          >
            Volver al inicio
          </Button>
        </div>
      </div>
    </AppShell>
  );
};

export default Results;
