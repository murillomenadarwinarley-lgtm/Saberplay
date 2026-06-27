import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Play, Lock, Star, ChevronRight, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import mascot from "@/assets/mascot-jaguar.png";
import type { Materia, JuegoGenerado } from "@/lib/types";

interface HomeMapProps {
  materias: Materia[];
  juegos: JuegoGenerado[];
  grado: string;
}

const SUBJECT_ICONS: Record<string, string> = {
  Matemáticas: "📐", Matematicas: "📐", Matemáticas: "📐",
  Español: "📖", Lenguaje: "📖",
  Ciencias: "🔬",
  Sociales: "🌎",
  Inglés: "🇺🇸", Ingles: "🇺🇸",
};

const SUBJECT_COLORS: Record<string, string> = {
  Matemáticas: "#1CB0F6", Matematicas: "#1CB0F6",
  Español: "#58CC02", Lenguaje: "#58CC02",
  Ciencias: "#FF4B4B",
  Sociales: "#FFC800",
  Inglés: "#CE82FF", Ingles: "#CE82FF",
};

const STAGES = [
  { name: "Etapa 1 · Fundamentos", range: [0, 3] },
  { name: "Etapa 2 · Exploración", range: [4, 7] },
  { name: "Etapa 3 · Dominio", range: [8, 11] },
  { name: "Etapa 4 · Maestría", range: [12, 15] },
  { name: "Etapa 5 · Desafío final", range: [16, 19] },
];

export const HomeMap = ({ materias, juegos, grado }: HomeMapProps) => {
  const navigate = useNavigate();
  const mapRef = useRef<HTMLDivElement>(null);
  const [scrollY, setScrollY] = useState(0);

  useEffect(() => {
    const el = mapRef.current;
    if (!el) return;
    const handler = () => setScrollY(el.scrollTop);
    el.addEventListener("scroll", handler);
    return () => el.removeEventListener("scroll", handler);
  }, []);

  const nodes = materias.slice(0, 10).flatMap((m, mi) => {
    const materiaJuegos = juegos.filter((j) => j.actividad?.materia?.nombre === m.nombre);
    const completados = materiaJuegos.filter((j) => j.completado);
    return m.dba_codes.slice(0, 2).map((dba, di) => {
      const idx = mi * 2 + di;
      const hasJuego = materiaJuegos.length > di;
      const isCompleted = completados.length > di;
      const isUnlocked = idx <= completados.length + materiaJuegos.filter((j) => !j.completado).length || !hasJuego;
      const isCurrent = idx === completados.length && materiaJuegos.some((j) => !j.completado);
      return {
        id: `${m.id}-${dba}`,
        materia: m,
        dba,
        index: idx,
        isCompleted,
        isUnlocked: isUnlocked || isCompleted,
        isCurrent,
        juegoId: isCurrent ? materiaJuegos.find((j) => !j.completado)?.id : null,
      };
    });
  }).sort((a, b) => a.index - b.index);

  const getStage = (idx: number) => {
    for (const s of STAGES) {
      if (idx >= s.range[0] && idx <= s.range[1]) return s;
    }
    return STAGES[STAGES.length - 1];
  };

  const getSubjectIcon = (nombre: string) => SUBJECT_ICONS[nombre] || "📚";
  const getSubjectColor = (nombre: string) => SUBJECT_COLORS[nombre] || "#58CC02";

  return (
    <div ref={mapRef} className="relative rounded-3xl overflow-hidden" style={{ maxHeight: "calc(100vh - 250px)" }}>
      <div className="absolute inset-0 bg-gradient-to-b from-[#0F0F1A] via-[#1A1A2E] to-[#0D0D1A]" />

      <div className="absolute top-0 left-0 right-0 h-40 bg-gradient-to-b from-[#1CB0F6]/10 to-transparent pointer-events-none" />
      <div className="absolute bottom-0 left-0 right-0 h-40 bg-gradient-to-t from-[#0D0D1A] to-transparent pointer-events-none" />

      <div className="relative z-10 py-12 px-6">
        <div className="text-center mb-10">
          <div className="inline-flex items-center gap-2 bg-white/10 rounded-full px-4 py-2 backdrop-blur-sm">
            <Sparkles className="h-4 w-4 text-[#FFC800]" />
            <span className="text-white text-sm font-bold">Grado {grado} · Colombia</span>
          </div>
          <h2 className="text-2xl md:text-4xl font-extrabold text-white mt-4">
            Tu aventura <span className="text-[#58CC02]">comienza aquí</span>
          </h2>
          <p className="text-gray-400 mt-2 text-sm">Sigue el camino, completa los nodos y domina todas las materias</p>
        </div>

        <div className="flex flex-col items-center relative">
          {nodes.map((node, i) => {
            const stage = getStage(node.index);
            const showStage = i === 0 || (i > 0 && getStage(nodes[i - 1].index).name !== stage.name);
            const isEven = i % 2 === 0;

            return (
              <div key={node.id} className="flex flex-col items-center w-full max-w-xs">
                {showStage && (
                  <div className="mb-6 mt-4 text-center">
                    <div className="bg-gradient-to-r from-[#58CC02] to-[#89E219] text-white text-xs font-extrabold px-4 py-1.5 rounded-full shadow-[0_2px_10px_rgba(88,204,2,0.3)]">
                      {stage.name}
                    </div>
                  </div>
                )}

                <div className={cn(
                  "flex items-center gap-4 w-full",
                  isEven ? "flex-row" : "flex-row-reverse"
                )}>
                  <div className="flex-1">
                    <div className={cn(
                      "flex items-center gap-2",
                      isEven ? "justify-end" : "justify-start"
                    )}>
                      {node.isCompleted && (
                        <div className="flex gap-0.5">
                          {[1, 2, 3].map((s) => (
                            <Star key={s} className="h-3 w-3 text-[#FFC800] fill-[#FFC800]" />
                          ))}
                        </div>
                      )}
                      {!node.isUnlocked && (
                        <Lock className="h-4 w-4 text-gray-600" />
                      )}
                    </div>
                    <div className={cn(
                      "text-xs font-bold mt-1",
                      isEven ? "text-right" : "text-left",
                      node.isCompleted ? "text-[#58CC02]" : node.isUnlocked ? "text-white" : "text-gray-600"
                    )}>
                      {node.dba}
                    </div>
                  </div>

                  <div className="relative shrink-0">
                    {node.isCurrent && (
                      <div className="absolute -inset-3 rounded-full bg-[#58CC02]/20 animate-ping" />
                    )}
                    <div className={cn(
                      "h-20 w-20 rounded-full flex items-center justify-center text-3xl border-4 transition-all duration-300 relative",
                      node.isCompleted && "bg-[#58CC02] border-[#89E219] shadow-[0_0_30px_rgba(88,204,2,0.4)]",
                      node.isCurrent && "bg-[#1CB0F6] border-[#58CC02] shadow-[0_0_30px_rgba(88,204,2,0.5)] animate-pulse",
                      node.isUnlocked && !node.isCompleted && !node.isCurrent && "bg-[#1A1A2E] border-[#58CC02]/50 hover:border-[#58CC02]",
                      !node.isUnlocked && "bg-[#0D0D1A] border-gray-800"
                    )}>
                      {node.isCompleted ? (
                        <div className="relative">
                          <span>{getSubjectIcon(node.materia.nombre)}</span>
                          <div className="absolute -top-1 -right-1 h-5 w-5 rounded-full bg-[#FFC800] flex items-center justify-center">
                            <Star className="h-3 w-3 text-white fill-white" />
                          </div>
                        </div>
                      ) : node.isUnlocked ? (
                        <span className="drop-shadow-lg">{getSubjectIcon(node.materia.nombre)}</span>
                      ) : (
                        <Lock className="h-6 w-6 text-gray-600" />
                      )}
                    </div>
                    {node.isCurrent && (
                      <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 whitespace-nowrap">
                        <Button onClick={() => node.juegoId && navigate(`/app/student/play?juego=${node.juegoId}`)}
                          className="bg-[#58CC02] hover:bg-[#3F9E00] text-white font-extrabold text-xs px-4 py-1.5 rounded-full shadow-[0_3px_0_0_#3F9E00] active:translate-y-1 active:shadow-none transition-all h-auto">
                          <Play className="h-3 w-3 mr-1 fill-white" /> EMPEZAR
                        </Button>
                      </div>
                    )}
                  </div>

                  <div className="flex-1">
                    <div className={cn(
                      "text-xs font-bold",
                      isEven ? "text-left" : "text-right",
                      node.isCompleted ? "text-[#58CC02]" : node.isUnlocked ? "text-white" : "text-gray-600"
                    )}>
                      {node.materia.nombre}
                    </div>
                    <div className={cn(
                      "text-[10px] mt-0.5",
                      isEven ? "text-left" : "text-right",
                      "text-gray-500"
                    )}>
                      {node.isCompleted ? "Completado" : node.isUnlocked ? "Disponible" : "Bloqueado"}
                    </div>
                  </div>
                </div>

                {i < nodes.length - 1 && (
                  <div className="flex flex-col items-center py-2">
                    <div className={cn(
                      "w-1 h-8 rounded-full",
                      node.isCompleted ? "bg-[#58CC02]" : "bg-gray-800"
                    )} />
                    <div className={cn(
                      "w-6 h-6 rounded-full border-2 flex items-center justify-center",
                      node.isCompleted ? "border-[#58CC02] bg-[#58CC02]/20" : "border-gray-800"
                    )}>
                      <ChevronRight className={cn(
                        "h-3 w-3",
                        node.isCompleted ? "text-[#58CC02]" : "text-gray-600"
                      )} />
                    </div>
                    <div className={cn(
                      "w-1 h-8 rounded-full",
                      node.isCompleted ? "bg-[#58CC02]" : "bg-gray-800"
                    )} />
                  </div>
                )}
              </div>
            );
          })}
        </div>

        <div className="text-center mt-8 mb-4">
          <img src={mascot} alt="Saberito" className="h-16 mx-auto drop-shadow-2xl animate-float" />
          <p className="text-gray-400 text-sm mt-2 font-bold">¡Sigue así, {nodes.filter((n) => n.isCompleted).length} nodos completados!</p>
        </div>
      </div>
    </div>
  );
};
