import { useState } from "react";
import { Check, X } from "lucide-react";
import { cn } from "@/lib/utils";
import type { PreguntaMatchColumns } from "@/lib/types";

interface Props {
  pregunta: PreguntaMatchColumns;
  onAnswer: (correcta: boolean) => void;
}

export const MatchColumnsGame = ({ pregunta, onAnswer }: Props) => {
  const [matches, setMatches] = useState<[number, number | null][]>(
    pregunta.columna_a.map((_, i) => [i, null]),
  );
  const [selectedA, setSelectedA] = useState<number | null>(null);
  const [submitted, setSubmitted] = useState(false);

  const handleA = (i: number) => {
    if (submitted) return;
    if (matches.find(([a]) => a === i)?.[1] !== null) return;
    setSelectedA(i);
  };

  const handleB = (i: number) => {
    if (selectedA === null || submitted) return;
    const newMatches = matches.map(([a, b]) => a === selectedA ? [a, i] as [number, number | null] : [a, b] as [number, number | null]);
    setMatches(newMatches);
    setSelectedA(null);
  };

  const allMatched = matches.every(([, b]) => b !== null);

  const handleSubmit = () => {
    if (!allMatched) return;
    setSubmitted(true);
    const correct = pregunta.pares_correctos.every(([a, b]) =>
      matches.find(([ma]) => ma === a)?.[1] === b
    );
    setTimeout(() => onAnswer(correct), 1000);
  };

  const getMatchedB = (aIdx: number): number | null =>
    matches.find(([a]) => a === aIdx)?.[1] ?? null;

  const getMatchedA = (bIdx: number): number | null =>
    matches.find(([, b]) => b === bIdx)?.[0] ?? null;

  return (
    <div>
      <h2 className="text-xl font-extrabold text-[#1A1A2E] mb-6">{pregunta.instruccion}</h2>
      <div className="grid grid-cols-2 gap-6">
        <div className="space-y-2">
          {pregunta.columna_a.map((item, i) => {
            const matched = getMatchedB(i);
            return (
              <button
                key={`a-${i}`}
                onClick={() => handleA(i)}
                className={cn(
                  "w-full text-left px-4 py-3 rounded-2xl border-2 font-bold transition-all",
                  submitted
                    ? pregunta.pares_correctos.some(([a]) => a === i && matched === pregunta.pares_correctos.find(([pa]) => pa === a)?.[1])
                      ? "border-[#58CC02] bg-[#E5F5D6] text-[#3F9E00]"
                      : "border-[#FF4B4B] bg-[#FFD6D6] text-[#CC1F1F]"
                    : selectedA === i
                      ? "border-[#58CC02] bg-[#E5F5D6]"
                      : matched !== null
                        ? "border-[#1CB0F6] bg-[#D4F0FD]"
                        : "border-gray-200 hover:border-[#58CC02]",
                )}
              >
                <div className="flex items-center gap-2">
                  <span className="text-xs text-gray-400 w-5">{i + 1}.</span>
                  <span className="flex-1">{item}</span>
                  {matched !== null && <Check className="h-4 w-4 text-[#1CB0F6]" />}
                </div>
              </button>
            );
          })}
        </div>
        <div className="space-y-2">
          {pregunta.columna_b.map((item, i) => {
            const matchedBy = getMatchedA(i);
            return (
              <button
                key={`b-${i}`}
                onClick={() => handleB(i)}
                className={cn(
                  "w-full text-left px-4 py-3 rounded-2xl border-2 font-bold transition-all",
                  submitted
                    ? pregunta.pares_correctos.some(([, b]) => b === i)
                      ? "border-[#58CC02] bg-[#E5F5D6] text-[#3F9E00]"
                      : "border-gray-200 bg-gray-50 text-gray-400"
                    : matchedBy !== null
                      ? "border-[#1CB0F6] bg-[#D4F0FD]"
                      : selectedA !== null
                        ? "border-[#58CC02] bg-[#F5FBE8] hover:bg-[#E5F5D6] cursor-pointer"
                        : "border-gray-200",
                )}
              >
                <div className="flex items-center gap-2">
                  <span className="text-xs text-gray-400 w-5">{String.fromCharCode(65 + i)}.</span>
                  <span className="flex-1">{item}</span>
                  {matchedBy !== null && <Check className="h-4 w-4 text-[#1CB0F6]" />}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {!submitted && allMatched && (
        <button
          onClick={handleSubmit}
          className="mt-6 w-full py-3 rounded-2xl bg-[#58CC02] text-white font-extrabold shadow-[0_4px_0_0_#3F9E00] active:translate-y-1 active:shadow-none transition-all"
        >
          Verificar
        </button>
      )}
    </div>
  );
};
