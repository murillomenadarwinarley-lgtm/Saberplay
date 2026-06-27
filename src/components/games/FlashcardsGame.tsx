import { useState } from "react";
import { RotateCw, Check, X } from "lucide-react";
import { cn } from "@/lib/utils";
import type { PreguntaFlashcard } from "@/lib/types";

interface Props {
  preguntas: PreguntaFlashcard[];
  onComplete: (score: number, total: number) => void;
}

export const FlashcardsGame = ({ preguntas, onComplete }: Props) => {
  const [idx, setIdx] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [known, setKnown] = useState<boolean[]>([]);

  const current = preguntas[idx];
  const isLast = idx === preguntas.length - 1;

  const handleKnown = (k: boolean) => {
    const newKnown = [...known, k];
    setKnown(newKnown);
    if (isLast) {
      onComplete(newKnown.filter(Boolean).length, preguntas.length);
    } else {
      setFlipped(false);
      setIdx((i) => i + 1);
    }
  };

  return (
    <div className="max-w-lg mx-auto text-center">
      <div className="text-sm font-bold text-gray-500 mb-4">
        Tarjeta {idx + 1} de {preguntas.length}
      </div>
      <div className="relative" style={{ minHeight: 260 }}>
        <div
          onClick={() => setFlipped(!flipped)}
          className={cn(
            "w-full cursor-pointer rounded-3xl border-2 p-8 transition-all duration-500",
            flipped
              ? "bg-[#E5F5D6] border-[#58CC02]"
              : "bg-white border-gray-200 hover:border-[#58CC02] hover:-translate-y-1",
          )}
        >
          <div className="flex flex-col items-center justify-center min-h-[180px]">
            <div className="text-xs font-bold uppercase tracking-wider text-gray-400 mb-3">
              {flipped ? "Definición" : "Término"}
            </div>
            <p className="text-2xl font-extrabold text-[#1A1A2E]">
              {flipped ? current.back : current.front}
            </p>
          </div>
          <div className="flex items-center justify-center gap-2 text-sm text-gray-400 mt-4">
            <RotateCw className="h-4 w-4" />
            <span>Click para voltear</span>
          </div>
        </div>
      </div>
      {flipped && (
        <div className="flex gap-3 mt-6 justify-center animate-bounce-in">
          <button
            onClick={() => handleKnown(false)}
            className="flex items-center gap-2 px-6 py-3 rounded-2xl border-2 border-[#FF4B4B] text-[#FF4B4B] font-bold hover:bg-[#FFD6D6] transition-all"
          >
            <X className="h-5 w-5" /> No sabía
          </button>
          <button
            onClick={() => handleKnown(true)}
            className="flex items-center gap-2 px-6 py-3 rounded-2xl border-2 border-[#58CC02] text-[#58CC02] font-bold hover:bg-[#E5F5D6] transition-all"
          >
            <Check className="h-5 w-5" /> Sabía
          </button>
        </div>
      )}
    </div>
  );
};
