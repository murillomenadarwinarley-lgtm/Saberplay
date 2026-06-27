import { useState, useCallback, useRef, useEffect } from "react";
import { Loader2, Zap, Heart } from "lucide-react";
import { cn } from "@/lib/utils";
import type { PreguntaJuego, GameType } from "@/lib/types";
import { QuizGame } from "./QuizGame";
import { FlashcardsGame } from "./FlashcardsGame";
import { DragDropGame } from "./DragDropGame";
import { FillBlankGame } from "./FillBlankGame";
import { OrderWordsGame } from "./OrderWordsGame";
import { MatchColumnsGame } from "./MatchColumnsGame";
import { TrueFalseGame } from "./TrueFalseGame";

interface Props {
  preguntas: PreguntaJuego[];
  tipo: GameType;
  onComplete: (score: number, total: number, answers: boolean[]) => void;
}

export const GameHost = ({ preguntas, tipo, onComplete }: Props) => {
  const [idx, setIdx] = useState(0);
  const [answers, setAnswers] = useState<boolean[]>([]);
  const [streak, setStreak] = useState(0);
  const [hearts, setHearts] = useState(5);
  const [showFeedback, setShowFeedback] = useState(false);
  const [lastCorrect, setLastCorrect] = useState<boolean | null>(null);
  const [timer, setTimer] = useState(30);
  const [timerActive, setTimerActive] = useState(true);
  const [confetti, setConfetti] = useState<{ id: number; x: number; delay: number }[]>([]);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    if (!timerActive || showFeedback) return;
    intervalRef.current = setInterval(() => {
      setTimer((t) => {
        if (t <= 1) { clearInterval(intervalRef.current!); return 0; }
        return t - 1;
      });
    }, 1000);
    return () => { if (intervalRef.current) clearInterval(intervalRef.current); };
  }, [timerActive, showFeedback, idx]);

  useEffect(() => {
    if (timer === 0 && !showFeedback) {
      handleAnswer(false);
    }
  }, [timer]);

  const handleAnswer = useCallback((correct: boolean) => {
    if (showFeedback) return;
    setTimerActive(false);
    if (intervalRef.current) clearInterval(intervalRef.current);
    setLastCorrect(correct);
    setShowFeedback(true);

    const newHearts = correct ? hearts : Math.max(0, hearts - 1);

    if (correct) {
      setStreak((s) => s + 1);
      setConfetti(Array.from({ length: 8 }).map((_, i) => ({ id: i, x: Math.random() * 80 + 10, delay: Math.random() * 0.5 })));
      setTimeout(() => setConfetti([]), 1200);
    } else {
      setHearts(newHearts);
    }

    const newAnswers = [...answers, correct];
    setAnswers(newAnswers);

    const isLast = idx === preguntas.length - 1;
    const gameOver = newHearts <= 0;

    setTimeout(() => {
      if (isLast || gameOver) {
        if (gameOver && !correct) {
          setTimeout(() => onComplete(
            newAnswers.filter(Boolean).length,
            preguntas.length,
            newAnswers,
          ), 500);
          return;
        }
        onComplete(newAnswers.filter(Boolean).length, preguntas.length, newAnswers);
      } else {
        setShowFeedback(false);
        setLastCorrect(null);
        setIdx((i) => i + 1);
        setTimer(30);
        setTimerActive(true);
      }
    }, correct ? 800 : 1400);
  }, [showFeedback, idx, answers, hearts, preguntas.length, onComplete]);

  const currentQ = preguntas[idx];
  const progress = ((idx + (showFeedback ? 1 : 0)) / preguntas.length) * 100;

  if (!currentQ) return null;

  return (
    <div className="relative animate-fade-in-up">
      {confetti.map((c) => (
        <div key={c.id} className="absolute top-0 text-2xl z-50 animate-confetti-fall pointer-events-none" style={{ left: `${c.x}%`, animationDelay: `${c.delay}s` }}>
          {["⭐", "🌟", "✨", "🎉", "💫"][c.id % 5]}
        </div>
      ))}

      <div className="flex items-center gap-3 mb-6">
        <div className="flex-1 h-3 bg-gray-200 rounded-full overflow-hidden">
          <div className="h-full bg-gradient-to-r from-[#58CC02] to-[#89E219] rounded-full transition-all duration-500" style={{ width: `${progress}%` }} />
        </div>
        <span className="text-sm font-bold text-gray-500 shrink-0">{idx + 1}/{preguntas.length}</span>
        <div className="flex items-center gap-2 shrink-0">
          {Array.from({ length: 5 }).map((_, i) => (
            <Heart key={i} className={cn("h-5 w-5 transition-all", i < hearts ? "text-[#FF4B4B] fill-[#FF4B4B]" : "text-gray-200 fill-gray-200")} />
          ))}
        </div>
      </div>

      <div className="flex items-center justify-between mb-4">
        <div className="text-xs font-bold text-[#1CB0F6] uppercase tracking-wider">
          {tipo === "quiz" ? "Opción múltiple" :
           tipo === "flashcards" ? "Flashcards" :
           tipo === "dragdrop" ? "Arrastrar y soltar" :
           tipo === "fillblank" ? "Completar texto" :
           tipo === "orderwords" ? "Ordenar palabras" :
           tipo === "matchcolumns" ? "Relacionar columnas" :
           tipo === "truefalse" ? "Verdadero/Falso" : tipo}
        </div>
        <div className="flex items-center gap-3 text-sm font-bold">
          {streak > 1 && <span className="text-[#FF4B4B]"><Zap className="inline h-4 w-4" /> x{streak}</span>}
          <span className={cn("font-extrabold", timer <= 5 ? "text-[#FF4B4B] animate-pulse" : "text-gray-500")}>{timer}s</span>
        </div>
      </div>

      <div className="bg-white rounded-3xl border-2 border-gray-100 shadow-[0_2px_12px_rgba(0,0,0,0.06)] p-6 md:p-8">
        {currentQ.tipo === "quiz" && (
          <QuizGame pregunta={currentQ} onAnswer={handleAnswer} disabled={showFeedback} />
        )}
        {currentQ.tipo === "dragdrop" && (
          <DragDropGame pregunta={currentQ} onAnswer={handleAnswer} />
        )}
        {currentQ.tipo === "fillblank" && (
          <FillBlankGame pregunta={currentQ} onAnswer={handleAnswer} />
        )}
        {currentQ.tipo === "orderwords" && (
          <OrderWordsGame pregunta={currentQ} onAnswer={handleAnswer} />
        )}
        {currentQ.tipo === "matchcolumns" && (
          <MatchColumnsGame pregunta={currentQ} onAnswer={handleAnswer} />
        )}
        {currentQ.tipo === "truefalse" && (
          <TrueFalseGame pregunta={currentQ} onAnswer={handleAnswer} disabled={showFeedback} />
        )}
        {currentQ.tipo === "flashcards" && (
          <div className="text-center py-8 text-gray-500">
            Las flashcards se muestran en modo repaso al final
          </div>
        )}
      </div>

      {showFeedback && (
        <div className={cn(
          "mt-4 rounded-2xl p-4 text-center font-extrabold text-lg animate-bounce-in",
          lastCorrect ? "bg-[#E5F5D6] text-[#3F9E00]" : "bg-[#FFD6D6] text-[#CC1F1F]",
        )}>
          {lastCorrect ? `¡Correcto! +15 XP${streak > 1 ? ` Racha x${streak}` : ""}` : "¡Sigue intentando!"}
        </div>
      )}
    </div>
  );
};

export const FlashcardsReview = ({ preguntas, onComplete }: { preguntas: PreguntaJuego[]; onComplete: () => void }) => {
  const fcs = preguntas.filter((p): p is PreguntaJuego & { tipo: "flashcards" } => p.tipo === "flashcards");
  if (fcs.length === 0) { onComplete(); return null; }
  return <FlashcardsGame preguntas={fcs.map(f => ({ front: f.front, back: f.back }))} onComplete={() => onComplete()} />;
};
