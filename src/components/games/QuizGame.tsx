import { useState } from "react";
import { Check, X, Star } from "lucide-react";
import { cn } from "@/lib/utils";
import type { PreguntaQuiz } from "@/lib/types";

interface Props {
  pregunta: PreguntaQuiz;
  onAnswer: (correcta: boolean) => void;
  disabled?: boolean;
}

export const QuizGame = ({ pregunta, onAnswer, disabled }: Props) => {
  const [selected, setSelected] = useState<number | null>(null);

  const handleClick = (i: number) => {
    if (selected !== null || disabled) return;
    setSelected(i);
    setTimeout(() => {
      onAnswer(i === pregunta.correcta);
      setSelected(null);
    }, 1000);
  };

  return (
    <div>
      <h2 className="text-xl md:text-2xl font-extrabold text-[#1A1A2E] mb-6">{pregunta.pregunta}</h2>
      <div className="space-y-3">
        {pregunta.opciones.map((opt, i) => {
          const isSel = selected === i;
          const isCorrect = i === pregunta.correcta;
          const showFeedback = selected !== null;

          return (
            <button
              key={i}
              onClick={() => handleClick(i)}
              disabled={showFeedback || disabled}
              className={cn(
                "w-full text-left px-5 py-4 rounded-2xl border-2 font-bold transition-all duration-200 flex items-center gap-3",
                showFeedback && isCorrect && "border-[#58CC02] bg-[#E5F5D6] text-[#3F9E00]",
                showFeedback && isSel && !isCorrect && "border-[#FF4B4B] bg-[#FFD6D6] text-[#CC1F1F] animate-shake",
                !showFeedback && isSel && "border-[#58CC02] bg-[#E5F5D6] shadow-[0_3px_0_0_#3F9E00] -translate-y-0.5",
                !showFeedback && !isSel && "border-gray-200 bg-white hover:border-[#58CC02] hover:bg-[#F5FBE8] hover:-translate-y-0.5",
              )}
            >
              <span className={cn(
                "h-8 w-8 rounded-xl border-2 flex items-center justify-center text-sm font-extrabold shrink-0",
                showFeedback && isCorrect && "border-[#58CC02] bg-[#58CC02] text-white",
                showFeedback && isSel && !isCorrect && "border-[#FF4B4B] bg-[#FF4B4B] text-white",
                !showFeedback && isSel && "border-[#58CC02] bg-[#58CC02] text-white",
                !showFeedback && !isSel && "border-gray-200 text-gray-400",
              )}>
                {showFeedback && isCorrect ? <Check className="h-4 w-4" /> :
                 showFeedback && isSel && !isCorrect ? <X className="h-4 w-4" /> :
                 String.fromCharCode(65 + i)}
              </span>
              <span className="flex-1">{opt}</span>
              {showFeedback && isCorrect && <Star className="h-5 w-5 text-[#FFC800] fill-[#FFC800]" />}
            </button>
          );
        })}
      </div>
      {selected !== null && pregunta.explicacion && (
        <div className={cn(
          "mt-4 rounded-2xl p-4 text-sm font-bold animate-bounce-in",
          selected === pregunta.correcta ? "bg-[#E5F5D6] text-[#3F9E00]" : "bg-[#FFD6D6] text-[#CC1F1F]"
        )}>
          {pregunta.explicacion}
        </div>
      )}
    </div>
  );
};
