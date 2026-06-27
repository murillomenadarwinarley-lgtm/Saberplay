import type { GameType, PreguntaJuego } from "./types";

const ANTHROPIC_API_URL = "https://api.anthropic.com/v1/messages";

function getApiKey(): string {
  const key = import.meta.env.VITE_ANTHROPIC_API_KEY;
  if (!key) {
    throw new Error("VITE_ANTHROPIC_API_KEY no configurada");
  }
  return key;
}

function buildPrompt(
  materia: string,
  grado: string,
  dba: string,
  tipo: GameType,
  count: number,
  studentId: string,
): string {
  const gameTypeDescriptions: Record<GameType, string> = {
    quiz: `${count} preguntas de opción múltiple con 4 opciones cada una, una correcta, con explicación breve`,
    flashcards: `${count} flashcards con término en el frente (front) y definición/equivalente atrás (back)`,
    dragdrop: `${count} ejercicios de arrastrar y soltar donde el estudiante clasifica items en categorías`,
    fillblank: `${count} oraciones con espacios en blanco para llenar, con opciones para cada espacio`,
    orderwords: `${count} ejercicios de ordenar palabras para formar oraciones correctas`,
    matchcolumns: `${count} ejercicios de relacionar dos columnas`,
    truefalse: `${count} afirmaciones de verdadero/falso con justificación`,
  };

  return `Eres un experto educativo colombiano especializado en los DBA (Derechos Básicos de Aprendizaje) del MEN.

Genera contenido educativo ÚNICO y DIFERENTE para el estudiante ID: "${studentId}".

MATERIA: ${materia}
GRADO: ${grado}
DBA: ${dba}
TIPO DE JUEGO: ${gameTypeDescriptions[tipo]}

REGLAS:
- Cada pregunta debe ser ÚNICA y diferente a cualquier otra generación
- Usa vocabulario y contextos colombianos
- Alineado estrictamente con los DBA del MEN para ${materia} grado ${grado}
- Dificultad apropiada para grado ${grado}
- Las respuestas deben estar en español (a menos que la materia sea Inglés)

Responde SOLO con un JSON válido (sin markdown, sin explicación adicional):
{
  "preguntas": [
    ${
      tipo === "quiz"
        ? '{"tipo":"quiz","pregunta":"...","opciones":["A","B","C","D"],"correcta":0,"explicacion":"..."}'
      : tipo === "flashcards"
        ? '{"tipo":"flashcards","front":"...","back":"..."}'
      : tipo === "dragdrop"
        ? '{"tipo":"dragdrop","instruccion":"...","items":["..."],"categorias":["..."],"respuestas":{"item":"categoria"}}'
      : tipo === "fillblank"
        ? '{"tipo":"fillblank","oracion":"...","blanks":["..."],"opciones":[["A","B"]],"respuestas":["..."]}'
      : tipo === "orderwords"
        ? '{"tipo":"orderwords","instruccion":"...","palabras":["..."],"respuesta_correcta":["..."]}'
      : tipo === "matchcolumns"
        ? '{"tipo":"matchcolumns","instruccion":"...","columna_a":["..."],"columna_b":["..."],"pares_correctos":[[0,1]]}'
      : tipo === "truefalse"
        ? '{"tipo":"truefalse","afirmacion":"...","correcta":true,"justificacion":"...","opciones_justificacion":["A","B"],"justificacion_correcta":0}'
        : ""
    }
  ]
}`;
}

export async function generarJuego(
  materia: string,
  grado: string,
  dba: string,
  tipo: GameType,
  studentId: string,
): Promise<PreguntaJuego[]> {
  const apiKey = getApiKey();

  const response = await fetch(ANTHROPIC_API_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-api-key": apiKey,
      "anthropic-version": "2023-06-01",
    },
    body: JSON.stringify({
      model: "claude-sonnet-4-20250514",
      max_tokens: 4096,
      messages: [
        {
          role: "user",
          content: buildPrompt(materia, grado, dba, tipo, 5, studentId),
        },
      ],
    }),
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Error Anthropic API: ${response.status} ${errorText}`);
  }

  const data = await response.json();
  const text = data.content[0].text;

  const jsonMatch = text.match(/\{[\s\S]*\}/);
  if (!jsonMatch) throw new Error("No se pudo extraer JSON de la respuesta");

  const parsed = JSON.parse(jsonMatch[0]);
  return parsed.preguntas as PreguntaJuego[];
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
