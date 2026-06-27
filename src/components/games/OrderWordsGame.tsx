import { useState } from "react";
import { ArrowUp, ArrowDown, Check, X } from "lucide-react";
import { cn } from "@/lib/utils";
import type { PreguntaOrderWords } from "@/lib/types";

interface Props {
  pregunta: PreguntaOrderWords;
  onAnswer: (correcta: boolean) => void;
}

export const OrderWordsGame = ({ pregunta, onAnswer }: Props) => {
  const [order, setOrder] = useState<string[]>(
    [...pregunta.palabras].sort(() => Math.random() - 0.5),
  );
  const [submitted, setSubmitted] = useState(false);

  const moveUp = (i: number) => {
    if (i === 0 || submitted) return;
    const newOrder = [...order];
    [newOrder[i - 1], newOrder[i]] = [newOrder[i], newOrder[i - 1]];
    setOrder(newOrder);
  };

  const moveDown = (i: number) => {
    if (i === order.length - 1 || submitted) return;
    const newOrder = [...order];
    [newOrder[i], newOrder[i + 1]] = [newOrder[i + 1], newOrder[i]];
    setOrder(newOrder);
  };

  const handleSubmit = () => {
    setSubmitted(true);
    const correct = order.every((w, i) => w === pregunta.respuesta_correcta[i]);
    setTimeout(() => onAnswer(correct), 1000);
  };

  return (
    <div>
      <h2 className="text-xl font-extrabold text-[#1A1A2E] mb-6">{pregunta.instruccion}</h2>
      <div className="space-y-2 max-w-md mx-auto">
        {order.map((word, i) => (
          <div
            key={word}
            className={cn(
              "flex items-center gap-3 px-5 py-3 rounded-2xl border-2 transition-all",
              submitted
                ? word === pregunta.respuesta_correcta[i]
                  ? "border-[#58CC02] bg-[#E5F5D6]"
                  : "border-[#FF4B4B] bg-[#FFD6D6]"
                : "border-gray-200 bg-white",
            )}
          >
            <span className="h-7 w-7 rounded-lg bg-gray-100 flex items-center justify-center text-xs font-bold text-gray-500">
              {i + 1}
            </span>
            <span className="flex-1 font-bold text-[#1A1A2E]">{word}</span>
            {!submitted && (
              <div className="flex gap-1">
                <button onClick={() => moveUp(i)} className="p-1 rounded-lg hover:bg-gray-100">
                  <ArrowUp className="h-4 w-4 text-gray-400" />
                </button>
                <button onClick={() => moveDown(i)} className="p-1 rounded-lg hover:bg-gray-100">
                  <ArrowDown className="h-4 w-4 text-gray-400" />
                </button>
              </div>
            )}
            {submitted && word === pregunta.respuesta_correcta[i] && (
              <Check className="h-5 w-5 text-[#58CC02]" />
            )}
            {submitted && word !== pregunta.respuesta_correcta[i] && (
              <X className="h-5 w-5 text-[#FF4B4B]" />
            )}
          </div>
        ))}
      </div>

      {!submitted && (
        <button
          onClick={handleSubmit}
          className="mt-6 w-full max-w-md mx-auto block py-3 rounded-2xl bg-[#58CC02] text-white font-extrabold shadow-[0_4px_0_0_#3F9E00] active:translate-y-1 active:shadow-none transition-all"
        >
          Verificar orden
        </button>
      )}
    </div>
  );
};
