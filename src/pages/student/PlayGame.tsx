import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { AppShell, NavItem } from "@/components/app/AppShell";
import { Home, Gamepad2, Trophy, Target, Loader2, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { GameHost, FlashcardsReview } from "@/components/games/GameHost";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { saveGameResult, checkAndAwardLogros } from "@/hooks/useData";
import type { JuegoGenerado, PreguntaJuego, GameType } from "@/lib/types";

const nav: NavItem[] = [
  { to: "/app/student", label: "Inicio", icon: Home },
  { to: "/app/student/play", label: "Jugar", icon: Gamepad2 },
  { to: "/app/student/progress", label: "Progreso", icon: Target },
  { to: "/app/student/rewards", label: "Logros", icon: Trophy },
];

const PlayGame = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const juegoId = params.get("juego");

  const [juego, setJuego] = useState<JuegoGenerado | null>(null);
  const [loading, setLoading] = useState(true);
  const [startedAt] = useState(Date.now());
  const [gamePhase, setGamePhase] = useState<"playing" | "flashcards" | "done">("playing");
  const [finalScore, setFinalScore] = useState(0);
  const [finalTotal, setFinalTotal] = useState(0);

  useEffect(() => {
    if (!juegoId || !user) {
      loadLatestGame();
    } else {
      loadGame(juegoId);
    }
  }, [juegoId, user]);

  const loadLatestGame = async () => {
    if (!user) { setLoading(false); return; }
    const { data } = await supabase
      .from("juegos_generados")
      .select("*, actividad:actividades(*, materia:materias(*))")
      .eq("estudiante_id", user.id)
      .eq("completado", false)
      .order("created_at", { ascending: false })
      .limit(1)
      .single();
    if (data) {
      setJuego(data as unknown as JuegoGenerado);
    }
    setLoading(false);
  };

  const loadGame = async (id: string) => {
    const { data } = await supabase
      .from("juegos_generados")
      .select("*, actividad:actividades(*, materia:materias(*))")
      .eq("id", id)
      .single();
    if (data) {
      setJuego(data as unknown as JuegoGenerado);
    }
    setLoading(false);
  };

  const handleComplete = async (score: number, total: number, _answers: boolean[]) => {
    setFinalScore(score);
    setFinalTotal(total);

    if (juego && user) {
      const tiempo = Math.round((Date.now() - startedAt) / 1000);

      const preguntas = juego.preguntas as PreguntaJuego[];
      const hasFlashcards = preguntas.some((p) => p.tipo === "flashcards");

      if (hasFlashcards) {
        setGamePhase("flashcards");
        return;
      }

      await saveGameResult(juego.id, user.id, score, total, tiempo);
      await checkAndAwardLogros(user.id);
      setGamePhase("done");
    }
  };

  const handleFlashcardsComplete = async () => {
    if (juego && user) {
      const tiempo = Math.round((Date.now() - startedAt) / 1000);
      await saveGameResult(juego.id, user.id, finalScore, finalTotal, tiempo);
      await checkAndAwardLogros(user.id);
    }
    setGamePhase("done");
  };

  if (loading) {
    return (
      <AppShell nav={nav} roleLabel="Estudiante" roleColor="duo" userName="">
        <div className="flex items-center justify-center py-20">
          <Loader2 className="h-8 w-8 animate-spin text-[#58CC02]" />
        </div>
      </AppShell>
    );
  }

  if (!juego) {
    return (
      <AppShell nav={nav} roleLabel="Estudiante" roleColor="duo" userName="">
        <div className="text-center py-20 space-y-4">
          <p className="text-gray-500 text-lg">No hay juegos pendientes.</p>
          <Button onClick={() => navigate("/app/student")} className="bg-[#58CC02] hover:bg-[#3F9E00] shadow-[0_4px_0_0_#3F9E00] active:translate-y-1 active:shadow-none">
            Volver al inicio
          </Button>
        </div>
      </AppShell>
    );
  }

  const preguntas = juego.preguntas as PreguntaJuego[];
  const actividad = juego.actividad;
  const materia = actividad?.materia;

  if (gamePhase === "done") {
    const pct = finalTotal > 0 ? Math.round((finalScore / finalTotal) * 100) : 0;
    const stars = pct >= 90 ? 3 : pct >= 70 ? 2 : pct >= 40 ? 1 : 0;
    navigate("/app/student/results", {
      state: {
        score: finalScore,
        total: finalTotal,
        percentage: pct,
        stars,
        materia: materia?.nombre || "",
        tipo: juego.tipo,
      },
    });
    return null;
  }

  if (gamePhase === "flashcards") {
    return (
      <AppShell nav={nav} roleLabel="Estudiante" roleColor="duo" userName="">
        <div className="max-w-2xl mx-auto">
          <button onClick={() => setGamePhase("done")} className="flex items-center gap-2 text-sm font-bold text-gray-500 mb-6 hover:text-[#58CC02]">
            <ArrowLeft className="h-4 w-4" /> Saltar repaso
          </button>
          <h2 className="text-xl font-extrabold text-[#1A1A2E] mb-6 text-center">Repaso con flashcards</h2>
          <FlashcardsReview preguntas={preguntas} onComplete={handleFlashcardsComplete} />
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell nav={nav} roleLabel="Estudiante" roleColor="duo" userName="">
      <div className="max-w-2xl mx-auto">
        {materia && (
          <div className="flex items-center gap-2 mb-4">
            <span className="text-lg">{materia.icono}</span>
            <span className="text-sm font-bold text-gray-500">{materia.nombre} &middot; {juego.tipo === "quiz" ? "Quiz" :
              juego.tipo === "flashcards" ? "Flashcards" :
              juego.tipo === "dragdrop" ? "Arrastrar" :
              juego.tipo === "fillblank" ? "Completar" :
              juego.tipo === "orderwords" ? "Ordenar" :
              juego.tipo === "matchcolumns" ? "Relacionar" :
              juego.tipo === "truefalse" ? "V/F" : juego.tipo}</span>
          </div>
        )}
        <GameHost
          preguntas={preguntas}
          tipo={juego.tipo as GameType}
          onComplete={handleComplete}
        />
      </div>
    </AppShell>
  );
};

export default PlayGame;
