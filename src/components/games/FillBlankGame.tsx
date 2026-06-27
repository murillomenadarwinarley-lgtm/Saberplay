import { useState } from "react";
import { Check, X } from "lucide-react";
import { cn } from "@/lib/utils";
import type { PreguntaFillBlank } from "@/lib/types";

interface Props {
  pregunta: PreguntaFillBlank;
  onAnswer: (correcta: boolean) => void;
}

export const FillBlankGame = ({ pregunta, onAnswer }: Props) => {
  const [selections, setSelections] = useState<(string | null)[]>(pregunta.blanks.map(() => null));
  const [submitted, setSubmitted] = useState(false);

  const allFilled = selections.every((s) => s !== null);

  const handleSelect = (blankIdx: number, value: string) => {
    if (submitted) return;
    const newSel = [...selections];
    newSel[blankIdx] = value;
    setSelections(newSel);
  };

  const handleSubmit = () => {
    if (!allFilled || submitted) return;
    setSubmitted(true);
    const correct = pregunta.respuestas.every((r, i) => selections[i] === r);
    setTimeout(() => onAnswer(correct), 1000);
  };

  const parts = pregunta.oracion.split("___");

  return (
    <div>
      <h2 className="text-xl font-extrabold text-[#1A1A2E] mb-6">Completa los espacios en blanco</h2>
      <div className="bg-white rounded-3xl border-2 border-gray-200 p-6 md:p-8 text-lg leading-relaxed">
        {parts.map((part, i) => (
          <span key={i}>
            {part}
            {i < pregunta.blanks.length && (
              <span className="inline-block mx-1">
                {selections[i] ? (
                  <span className={cn(
                    "inline-block px-3 py-1 rounded-lg font-bold border-2",
                    submitted
                      ? selections[i] === pregunta.respuestas[i]
                        ? "bg-[#E5F5D6] border-[#58CC02] text-[#3F9E00]"
                        : "bg-[#FFD6D6] border-[#FF4B4B] text-[#CC1F1F]"
                      : "bg-[#1CB0F6]/10 border-[#1CB0F6] text-[#1CB0F6]",
                  )}>
                    {selections[i]}
                    {submitted && selections[i] !== pregunta.respuestas[i] && (
                      <span className="ml-1 text-xs">({pregunta.respuestas[i]})</span>
                    )}
                  </span>
                ) : (
                  <span className="inline-block w-24 border-b-2 border-dashed border-gray-300 mx-1" />
                )}
              </span>
            )}
          </span>
        ))}
      </div>

      <div className="mt-6 space-y-3">
        {pregunta.blanks.map((blank, bi) => (
          <div key={bi} className="bg-white rounded-2xl border-2 border-gray-200 p-4">
            <div className="text-sm font-bold text-gray-500 mb-2">Espacio {bi + 1}</div>
            <div className="flex flex-wrap gap-2">
              {pregunta.opciones[bi].map((opt) => (
                <button
                  key={opt}
                  onClick={() => handleSelect(bi, opt)}
                  disabled={submitted}
                  className={cn(
                    "px-4 py-2 rounded-xl border-2 font-bold transition-all",
                    selections[bi] === opt
                      ? "border-[#58CC02] bg-[#E5F5D6] text-[#3F9E00]"
                      : "border-gray-200 hover:border-[#58CC02]",
                  )}
                >
                  {opt}
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>

      {!submitted && (
        <button
          onClick={handleSubmit}
          disabled={!allFilled}
          className={cn(
            "mt-6 w-full py-3 rounded-2xl font-extrabold shadow-[0_4px_0_0] transition-all active:translate-y-1 active:shadow-none",
            allFilled
              ? "bg-[#58CC02] text-white shadow-[#3F9E00]"
              : "bg-gray-200 text-gray-400 shadow-gray-200 cursor-not-allowed",
          )}
        >
          Verificar
        </button>
      )}
    </div>
  );
};
