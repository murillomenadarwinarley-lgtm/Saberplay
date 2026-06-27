import { useNavigate } from "react-router-dom";
import { Play, Star } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import mascot from "@/assets/mascot-jaguar.png";
import type { Materia, JuegoGenerado } from "@/lib/types";

interface HomeMapProps {
  materias: Materia[];
  juegos: JuegoGenerado[];
  grado: string;
}

const SUBJECT_META: Record<string, { icon: string; color: string; label: string }> = {
  Matemáticas: { icon: "📐", color: "#1CB0F6", label: "Matemáticas" },
  Matematicas: { icon: "📐", color: "#1CB0F6", label: "Matemáticas" },
  Español: { icon: "📖", color: "#58CC02", label: "Español" },
  Lenguaje: { icon: "📖", color: "#58CC02", label: "Español" },
  Ciencias: { icon: "🔬", color: "#FF4B4B", label: "Ciencias" },
  Sociales: { icon: "🌎", color: "#FFC800", label: "Sociales" },
  Inglés: { icon: "🇺🇸", color: "#CE82FF", label: "Inglés" },
  Ingles: { icon: "🇺🇸", color: "#CE82FF", label: "Inglés" },
};

const STAGES = [
  { name: "Etapa 1", sub: "Matemáticas · Números y operaciones" },
  { name: "Etapa 2", sub: "Español · Lectura y escritura" },
  { name: "Etapa 3", sub: "Ciencias · Naturaleza" },
  { name: "Etapa 4", sub: "Sociales · Historia y cultura" },
  { name: "Etapa 5", sub: "Inglés · Vocabulario básico" },
  { name: "Etapa 6", sub: "Matemáticas · Geometría" },
  { name: "Etapa 7", sub: "Español · Gramática" },
  { name: "Etapa 8", sub: "Ciencias · Cuerpo humano" },
  { name: "Etapa 9", sub: "Sociales · Geografía" },
  { name: "Etapa 10", sub: "Desafío final · Todo lo aprendido" },
];

export const HomeMap = ({ materias, juegos, grado }: HomeMapProps) => {
  const navigate = useNavigate();

  const nodes = STAGES.map((stage, stageIdx) => {
    const m = materias[stageIdx % Math.max(materias.length, 1)];
    const meta = m ? SUBJECT_META[m.nombre] || { icon: "📚", color: "#58CC02", label: m.nombre } : { icon: "📚", color: "#58CC02", label: stage.sub };
    const materiaJuegos = m ? juegos.filter((j) => j.actividad?.materia?.nombre === m.nombre) : [];
    const completados = materiaJuegos.filter((j) => j.completado);
    const isCompleted = completados.length > stageIdx;
    const hasPending = materiaJuegos.some((j) => !j.completado);
    const isCurrent = !isCompleted && (hasPending || stageIdx === 0);
    const firstPending = materiaJuegos.find((j) => !j.completado);
    return {
      ...stage,
      icon: meta.icon,
      color: meta.color,
      stageIdx,
      isCompleted,
      isCurrent,
      isLocked: stageIdx > completados.length + 1,
      juegoId: firstPending?.id || null,
      stars: isCompleted ? Math.min(3, 1 + Math.floor(Math.random() * 3)) : 0,
    };
  });

  return (
    <div className="fixed inset-0 overflow-y-auto" style={{ paddingTop: "80px", paddingBottom: "90px" }}>
      <div className="absolute inset-0 bg-gradient-to-b from-[#0a0a1a] via-[#0f0f2a] to-[#050510]">
        <div className="absolute top-20 left-10 w-64 h-64 bg-[#1CB0F6]/5 rounded-full blur-3xl" />
        <div className="absolute bottom-40 right-10 w-96 h-96 bg-[#58CC02]/5 rounded-full blur-3xl" />
        {Array.from({ length: 30 }).map((_, i) => (
          <div key={i} className="absolute rounded-full bg-white/5"
            style={{
              width: `${Math.random() * 3 + 1}px`,
              height: `${Math.random() * 3 + 1}px`,
              top: `${Math.random() * 100}%`,
              left: `${Math.random() * 100}%`,
              animation: `pulse ${2 + Math.random() * 3}s infinite`,
              animationDelay: `${Math.random() * 2}s`,
            }}
          />
        ))}
      </div>

      <div className="relative z-10 flex flex-col items-center px-4 pb-8">
        {nodes.map((node, i) => {
          const side = i % 2 === 0 ? "left" : "right";
          return (
            <div key={i} className="flex flex-col items-center w-full" style={{ minHeight: "220px" }}>
              {i > 0 && (
                <div className="flex flex-col items-center -mt-6 mb-2">
                  <div className={cn("w-1 h-12 rounded-full", node.isCompleted || node.isCurrent ? "bg-[#58CC02]" : "bg-gray-800")} />
                  <div className={cn(
                    "w-4 h-4 rounded-full border-2",
                    node.isCompleted ? "border-[#58CC02] bg-[#58CC02]" :
                    node.isCurrent ? "border-[#58CC02] bg-[#58CC02]/50 animate-pulse" : "border-gray-700 bg-gray-900"
                  )} />
                  <div className={cn("w-1 h-12 rounded-full", node.isCompleted || node.isCurrent ? "bg-[#58CC02]" : "bg-gray-800")} />
                </div>
              )}

              <div className={cn(
                "flex items-center w-full max-w-lg gap-4",
                side === "left" ? "flex-row" : "flex-row-reverse"
              )}>
                <div className={cn("flex-1", side === "left" ? "text-right" : "text-left")}>
                  <div className={cn(
                    "inline-block px-3 py-1 rounded-full text-[10px] font-extrabold uppercase tracking-wider mb-2",
                    node.isCompleted ? "bg-[#58CC02]/20 text-[#58CC02]" :
                    node.isCurrent ? "bg-[#FFC800]/20 text-[#FFC800]" : "bg-gray-800 text-gray-500"
                  )}>
                    {node.name}
                  </div>
                  <div className={cn(
                    "text-sm font-bold",
                    node.isCompleted || node.isCurrent ? "text-white" : "text-gray-600"
                  )}>
                    {node.sub}
                  </div>
                  {node.isCompleted && (
                    <div className="flex gap-0.5 mt-1 justify-end">
                      {[1, 2, 3].map((s) => (
                        <Star key={s} className={cn("h-4 w-4", s <= node.stars ? "text-[#FFC800] fill-[#FFC800]" : "text-gray-600")} />
                      ))}
                    </div>
                  )}
                </div>

                <div className="relative shrink-0" style={{ minWidth: "150px", minHeight: "150px" }}>
                  {node.isCurrent && (
                    <>
                      <div className="absolute -inset-4 rounded-full bg-[#58CC02]/10 animate-ping" />
                      <img src={mascot} alt="Saberito" className="absolute -top-12 left-1/2 -translate-x-1/2 h-14 w-14 drop-shadow-2xl animate-bounce z-10" />
                    </>
                  )}
                  <div className={cn(
                    "w-[150px] h-[150px] rounded-full flex flex-col items-center justify-center border-[5px] transition-all duration-500 relative",
                    node.isCompleted && "bg-[#58CC02] border-[#89E219] shadow-[0_0_50px_rgba(88,204,2,0.3)]",
                    node.isCurrent && "bg-gradient-to-br from-[#1CB0F6] to-[#0D8EC4] border-[#58CC02] shadow-[0_0_60px_rgba(88,204,2,0.4)]",
                    node.isLocked && "bg-[#0D0D1A] border-gray-800",
                    !node.isCompleted && !node.isCurrent && !node.isLocked && "bg-[#1A1A2E] border-[#58CC02]/30"
                  )}>
                    <span className="text-5xl drop-shadow-xl">{node.isLocked ? "🔒" : node.icon}</span>
                    {node.isCompleted && (
                      <div className="absolute -top-1 -right-1">
                        <div className="h-8 w-8 rounded-full bg-[#FFC800] flex items-center justify-center shadow-lg">
                          <Star className="h-5 w-5 text-white fill-white" />
                        </div>
                      </div>
                    )}
                  </div>

                  {node.isCurrent && (
                    <div className="absolute -bottom-4 left-1/2 -translate-x-1/2 whitespace-nowrap">
                      <Button onClick={() => navigate(node.juegoId ? `/app/student/play?juego=${node.juegoId}` : "/app/student/play")}
                        className="bg-[#58CC02] hover:bg-[#3F9E00] text-white font-extrabold text-sm px-6 py-3 rounded-full shadow-[0_4px_0_0_#3F9E00] active:translate-y-1 active:shadow-none transition-all h-auto">
                        <Play className="h-4 w-4 mr-1.5 fill-white" /> EMPEZAR
                      </Button>
                    </div>
                  )}
                </div>

                <div className={cn("flex-1", side === "left" ? "text-left" : "text-right")}>
                  {node.isLocked && (
                    <div className="text-gray-600 text-xs font-bold">Bloqueado</div>
                  )}
                  {node.isCurrent && (
                    <div className="text-[#58CC02] text-xs font-bold animate-pulse">¡Disponible!</div>
                  )}
                  {node.isCompleted && (
                    <div className="text-[#58CC02] text-xs font-bold">Completado ✓</div>
                  )}
                </div>
              </div>
            </div>
          );
        })}

        <div className="mt-8 text-center">
          <img src={mascot} alt="Saberito" className="h-16 mx-auto drop-shadow-2xl animate-float" />
          <p className="text-gray-400 text-sm mt-2 font-bold">
            {nodes.filter((n) => n.isCompleted).length} de {nodes.length} etapas completadas
          </p>
        </div>
      </div>
    </div>
  );
};
