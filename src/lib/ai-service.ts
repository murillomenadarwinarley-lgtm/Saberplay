import { supabase } from "@/integrations/supabase/client";
import type { GameType, PreguntaJuego } from "./types";

export async function generarJuego(
  materia: string,
  grado: string,
  dba: string,
  tipo: GameType,
  studentId: string,
): Promise<PreguntaJuego[]> {
  const { data, error } = await supabase.functions.invoke("generar-juego-ai", {
    body: { materia, grado, dba, tipo, studentId },
  });

  if (error) {
    throw new Error(`Error generando juego: ${error.message}`);
  }

  return data.preguntas as PreguntaJuego[];
}

export async function generarJuegosMultiples(
  materia: string,
  grado: string,
  dba: string,
  tipo: GameType,
  estudiantes: { id: string; nombre: string }[],
): Promise<Map<string, PreguntaJuego[]>> {
  const results = new Map<string, PreguntaJuego[]>();

  const promises = estudiantes.map(async (est) => {
    try {
      const preguntas = await generarJuego(materia, grado, dba, tipo, est.id);
      results.set(est.id, preguntas);
    } catch (e) {
      console.error(`Error generando juego para ${est.nombre}:`, e);
      results.set(est.id, juegoRespaldo(tipo, dba));
    }
  });

  await Promise.allSettled(promises);
  return results;
}

function juegoRespaldo(tipo: GameType, dba: string): PreguntaJuego[] {
  if (tipo === "quiz") {
    return [
      {
        tipo: "quiz",
        pregunta: `Pregunta de respaldo para ${dba}. Selecciona la opción correcta.`,
        opciones: ["Opción A", "Opción B", "Opción C", "Opción D"],
        correcta: 0,
        explicacion: "Respuesta de respaldo.",
      },
    ];
  }
  return [
    {
      tipo: "truefalse" as const,
      afirmacion: `Pregunta de respaldo para ${dba}`,
      correcta: true,
      justificacion: "Justificación de respaldo.",
    },
  ];
}
