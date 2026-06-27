import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Play, Zap, Star, BookOpen, MessageSquare, Headphones, PenLine, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import type { Materia, JuegoGenerado } from "@/lib/types";

interface PracticeViewProps {
  materias: Materia[];
  juegos: JuegoGenerado[];
  onStartGame: (juegoId?: string) => void;
}

const ACTIVITY_TYPES = [
  { key: "quiz", label: "Quiz rápido", icon: "🧠", desc: "Preguntas de opción múltiple", xp: 20, time: "5 min" },
  { key: "flashcards", label: "Flashcards", icon: "🃏", desc: "Repaso con tarjetas", xp: 15, time: "3 min" },
  { key: "fillblank", label: "Completar frases", icon: "✍️", desc: "Llena los espacios en blanco", xp: 25, time: "7 min" },
  { key: "truefalse", label: "Verdadero/Falso", icon: "✅", desc: "Decide si es cierto o falso", xp: 15, time: "3 min" },
  { key: "matchcolumns", label: "Relacionar", icon: "🔗", desc: "Conecta conceptos relacionados", xp: 20, time: "5 min" },
  { key: "dragdrop", label: "Arrastrar", icon: "📦", desc: "Clasifica en categorías", xp: 20, time: "5 min" },
  { key: "orderwords", label: "Ordenar palabras", icon: "📝", desc: "Ordena correctamente la frase", xp: 15, time: "4 min" },
];

const QUICK_XP = [
  { subject: "Matemáticas", icon: "📐", xp: 20, time: "5 min", color: "#1CB0F6" },
  { subject: "Español", icon: "📖", xp: 20, time: "5 min", color: "#58CC02" },
  { subject: "Ciencias", icon: "🔬", xp: 20, time: "5 min", color: "#FF4B4B" },
  { subject: "Sociales", icon: "🌎", xp: 20, time: "5 min", color: "#FFC800" },
  { subject: "Inglés", icon: "🇺🇸", xp: 20, time: "5 min", color: "#CE82FF" },
];

export const PracticeView = ({ materias, juegos, onStartGame }: PracticeViewProps) => {
  const navigate = useNavigate();
  const [selectedSubject, setSelectedSubject] = useState<string | null>(null);
  const [selectedActivity, setSelectedActivity] = useState<string | null>(null);

  const handlePractice = () => {
    const pendingJuegos = juegos.filter((j) => !j.completado);
    if (pendingJuegos.length > 0) {
      navigate(`/app/student/play?juego=${pendingJuegos[0].id}`);
    } else {
      navigate("/app/student/play");
    }
  };

  return (
    <div className="space-y-6">

      <div className="bg-gradient-to-br from-[#58CC02] to-[#89E219] rounded-3xl p-6 text-white shadow-[0_6px_0_0_#3F9E00]">
        <h2 className="text-2xl font-extrabold">Practicar</h2>
        <p className="text-sm opacity-90 mt-1">Elige una materia y un tipo de actividad para practicar</p>
      </div>

      <div>
        <h3 className="font-extrabold text-lg text-[#1A1A2E] mb-3">Por materia</h3>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
          {QUICK_XP.map((q) => {
            const isSelected = selectedSubject === q.subject;
            return (
              <button key={q.subject} onClick={() => setSelectedSubject(isSelected ? null : q.subject)}
                className={cn(
                  "bg-white rounded-2xl p-4 border-2 text-center transition-all",
                  isSelected ? "border-[#58CC02] bg-[#E5F5D6] shadow-[0_3px_0_0_#3F9E00] -translate-y-0.5" : "border-gray-100 shadow-[0_2px_12px_rgba(0,0,0,0.06)] hover:border-[#58CC02]"
                )}>
                <div className="text-3xl mb-2">{q.icon}</div>
                <div className="font-extrabold text-sm text-[#1A1A2E]">{q.subject}</div>
                <div className="flex items-center justify-center gap-1 mt-2 text-xs font-bold" style={{ color: q.color }}>
                  <Zap className="h-3 w-3" />+{q.xp} XP
                </div>
              </button>
            );
          })}
        </div>
      </div>

      <div>
        <h3 className="font-extrabold text-lg text-[#1A1A2E] mb-3">Tipo de actividad</h3>
        <div className="grid sm:grid-cols-2 md:grid-cols-4 gap-3">
          {ACTIVITY_TYPES.map((a) => {
            const isSelected = selectedActivity === a.key;
            return (
              <button key={a.key} onClick={() => setSelectedActivity(isSelected ? null : a.key)}
                className={cn(
                  "bg-white rounded-2xl p-4 border-2 text-left transition-all",
                  isSelected ? "border-[#58CC02] bg-[#E5F5D6] shadow-[0_3px_0_0_#3F9E00] -translate-y-0.5" : "border-gray-100 shadow-[0_2px_12px_rgba(0,0,0,0.06)] hover:border-[#58CC02]"
                )}>
                <div className="text-2xl mb-2">{a.icon}</div>
                <div className="font-extrabold text-sm text-[#1A1A2E]">{a.label}</div>
                <div className="text-xs text-gray-400 mt-1">{a.desc}</div>
                <div className="flex items-center gap-2 mt-2 text-xs text-gray-400">
                  <span className="text-[#58CC02] font-bold">+{a.xp} XP</span>
                  <span>·</span>
                  <span>{a.time}</span>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex justify-center pt-4">
        <Button onClick={handlePractice}
          className="bg-[#58CC02] hover:bg-[#3F9E00] text-white font-extrabold text-lg px-10 py-6 rounded-2xl shadow-[0_6px_0_0_#3F9E00] active:translate-y-1.5 active:shadow-none transition-all">
          <Play className="h-6 w-6 mr-2 fill-white" />
          EMPEZAR {selectedSubject ? selectedSubject.toUpperCase() : ""}
          {selectedActivity ? ` - ${ACTIVITY_TYPES.find((a) => a.key === selectedActivity)?.label.toUpperCase()}` : ""}
          <Zap className="h-5 w-5 ml-2 text-[#FFC800]" />
          +20 XP
        </Button>
      </div>

      <div className="bg-gradient-to-r from-[#1CB0F6]/10 to-[#1CB0F6]/5 rounded-3xl p-6 border border-[#1CB0F6]/20">
        <div className="flex items-center gap-3 mb-3">
          <Star className="h-6 w-6 text-[#FFC800]" />
          <h3 className="font-extrabold text-lg text-[#1A1A2E]">Consejo del día</h3>
        </div>
        <p className="text-sm text-gray-600 leading-relaxed">
          Practicar 15 minutos al día mejora tu rendimiento hasta un 40%. ¡Completa al menos un juego diario para mantener tu racha!
        </p>
      </div>
    </div>
  );
};
