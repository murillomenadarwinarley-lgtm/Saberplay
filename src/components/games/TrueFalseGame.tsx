import { useState } from "react";
import { Check, X } from "lucide-react";
import { cn } from "@/lib/utils";
import type { PreguntaTrueFalse } from "@/lib/types";

interface Props {
  pregunta: PreguntaTrueFalse;
  onAnswer: (correcta: boolean) => void;
  disabled?: boolean;
}

export const TrueFalseGame = ({ pregunta, onAnswer, disabled }: Props) => {
  const [selected, setSelected] = useState<boolean | null>(null);
  const [justSel, setJustSel] = useState<number | null>(null);
  const [submitted, setSubmitted] = useState(false);

  const handleAnswer = (val: boolean) => {
    if (submitted || disabled) return;
    setSelected(val);
    if (!pregunta.opciones_justificacion) {
      setSubmitted(true);
      setTimeout(() => onAnswer(val === pregunta.correcta), 1000);
    }
  };

  const handleSubmitJust = () => {
    if (justSel === null || submitted) return;
    setSubmitted(true);
    const correct = selected === pregunta.correcta &&
      (pregunta.justificacion_correcta !== undefined ? justSel === pregunta.justificacion_correcta : true);
    setTimeout(() => onAnswer(correct), 1000);
  };

  return (
    <div>
      <div className="bg-white rounded-3xl border-2 border-gray-200 p-8 text-center mb-6">
        <div className="text-xs font-bold uppercase tracking-wider text-gray-400 mb-3">Verdadero o Falso</div>
        <p className="text-xl md:text-2xl font-extrabold text-[#1A1A2E]">{pregunta.afirmacion}</p>
      </div>

      <div className="flex gap-4 justify-center mb-6">
        <button
          onClick={() => handleAnswer(true)}
          disabled={submitted}
          className={cn(
            "flex items-center gap-3 px-8 py-4 rounded-2xl border-2 font-extrabold text-lg transition-all",
            submitted
              ? pregunta.correcta
                ? "border-[#58CC02] bg-[#E5F5D6] text-[#3F9E00]"
                : selected === true
                  ? "border-[#FF4B4B] bg-[#FFD6D6] text-[#CC1F1F]"
                  : "border-gray-200 text-gray-400"
              : selected === true
                ? "border-[#58CC02] bg-[#E5F5D6] text-[#3F9E00] shadow-[0_3px_0_0_#3F9E00]"
                : "border-gray-200 hover:border-[#58CC02] hover:bg-[#F5FBE8]",
          )}
        >
          <Check className="h-6 w-6" /> Verdadero
        </button>
        <button
          onClick={() => handleAnswer(false)}
          disabled={submitted}
          className={cn(
            "flex items-center gap-3 px-8 py-4 rounded-2xl border-2 font-extrabold text-lg transition-all",
            submitted
              ? !pregunta.correcta
                ? "border-[#58CC02] bg-[#E5F5D6] text-[#3F9E00]"
                : selected === false
                  ? "border-[#FF4B4B] bg-[#FFD6D6] text-[#CC1F1F]"
                  : "border-gray-200 text-gray-400"
              : selected === false
                ? "border-[#FF4B4B] bg-[#FFD6D6] text-[#CC1F1F] shadow-[0_3px_0_0_#CC1F1F]"
                : "border-gray-200 hover:border-[#FF4B4B] hover:bg-[#FFD6D6]",
          )}
        >
          <X className="h-6 w-6" /> Falso
        </button>
      </div>

      {selected !== null && pregunta.opciones_justificacion && !submitted && (
        <div className="animate-fade-in-up">
          <div className="text-sm font-bold text-gray-500 mb-3">Justifica tu respuesta:</div>
          <div className="space-y-2 mb-4">
            {pregunta.opciones_justificacion.map((opt, i) => (
              <button
                key={i}
                onClick={() => setJustSel(i)}
                className={cn(
                  "w-full text-left px-4 py-3 rounded-2xl border-2 font-semibold transition-all",
                  justSel === i
                    ? "border-[#58CC02] bg-[#E5F5D6]"
                    : "border-gray-200 hover:border-[#58CC02]",
                )}
              >
                {opt}
              </button>
            ))}
          </div>
          <button
            onClick={handleSubmitJust}
            disabled={justSel === null}
            className="w-full py-3 rounded-2xl bg-[#58CC02] text-white font-extrabold shadow-[0_4px_0_0_#3F9E00] active:translate-y-1 active:shadow-none transition-all"
          >
            Verificar
          </button>
        </div>
      )}

      {submitted && (
        <div className={cn(
          "mt-4 rounded-2xl p-4 text-center font-bold animate-bounce-in",
          selected === pregunta.correcta ? "bg-[#E5F5D6] text-[#3F9E00]" : "bg-[#FFD6D6] text-[#CC1F1F]",
        )}>
          <p>{selected === pregunta.correcta ? "¡Correcto!" : "Incorrecto"}</p>
          <p className="text-sm mt-1 font-normal">{pregunta.justificacion}</p>
        </div>
      )}
    </div>
  );
};
