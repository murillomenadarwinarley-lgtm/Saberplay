import { useState } from "react";
import { Check, X } from "lucide-react";
import { cn } from "@/lib/utils";
import type { PreguntaDragDrop } from "@/lib/types";

interface Props {
  pregunta: PreguntaDragDrop;
  onAnswer: (correcta: boolean) => void;
}

export const DragDropGame = ({ pregunta, onAnswer }: Props) => {
  const [placed, setPlaced] = useState<Record<string, string>>({});
  const [selectedItem, setSelectedItem] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  const remaining = pregunta.items.filter((item) => !placed[item]);

  const handleCategoryClick = (cat: string) => {
    if (!selectedItem || submitted) return;
    const newPlaced = { ...placed, [selectedItem]: cat };
    setPlaced(newPlaced);
    setSelectedItem(null);

    if (remaining.length <= 1) {
      setSubmitted(true);
      const correct = pregunta.items.every((item) => newPlaced[item] === pregunta.respuestas[item]);
      setTimeout(() => onAnswer(correct), 1000);
    }
  };

  const handleSubmit = () => {
    setSubmitted(true);
    const correct = pregunta.items.every((item) => placed[item] === pregunta.respuestas[item]);
    setTimeout(() => onAnswer(correct), 1000);
  };

  return (
    <div>
      <h2 className="text-xl font-extrabold text-[#1A1A2E] mb-6">{pregunta.instruccion}</h2>

      <div className="flex flex-wrap gap-3 mb-8 min-h-[60px] p-4 bg-gray-50 rounded-2xl">
        {pregunta.items.map((item) => {
          const isPlaced = placed[item] !== undefined;
          return (
            <button
              key={item}
              onClick={() => !isPlaced && !submitted && setSelectedItem(item)}
              className={cn(
                "px-4 py-2 rounded-xl border-2 font-bold transition-all",
                isPlaced
                  ? "border-transparent opacity-30"
                  : selectedItem === item
                    ? "border-[#58CC02] bg-[#E5F5D6] text-[#3F9E00]"
                    : "border-gray-200 bg-white hover:border-[#58CC02] cursor-pointer",
              )}
            >
              {item}
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-2 gap-4">
        {pregunta.categorias.map((cat) => {
          const itemsInCat = Object.entries(placed).filter(([, v]) => v === cat).map(([k]) => k);
          return (
            <div
              key={cat}
              onClick={() => handleCategoryClick(cat)}
              className={cn(
                "rounded-2xl border-2 p-4 min-h-[100px] transition-all",
                submitted
                  ? itemsInCat.every((item) => pregunta.respuestas[item] === cat)
                    ? "border-[#58CC02] bg-[#E5F5D6]"
                    : "border-[#FF4B4B] bg-[#FFD6D6]"
                  : "border-gray-200 bg-white",
              )}
            >
              <div className="font-extrabold text-sm text-gray-500 mb-2 uppercase">{cat}</div>
              <div className="flex flex-wrap gap-2">
                {itemsInCat.map((item) => (
                  <span key={item} className="px-3 py-1 rounded-lg bg-gray-100 text-sm font-bold">
                    {item}
                  </span>
                ))}
              </div>
            </div>
          );
        })}
      </div>

      {!submitted && Object.keys(placed).length > 0 && (
        <button
          onClick={handleSubmit}
          className="mt-6 w-full py-3 rounded-2xl bg-[#58CC02] text-white font-extrabold shadow-[0_4px_0_0_#3F9E00] active:translate-y-1 active:shadow-none transition-all"
        >
          Verificar respuesta
        </button>
      )}
    </div>
  );
};
