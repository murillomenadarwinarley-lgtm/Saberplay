import { createClient } from "https://esm.sh/@supabase/supabase-js@2.104.1";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

const ANTHROPIC_API_URL = "https://api.anthropic.com/v1/messages";

function buildPrompt(
  materia: string,
  grado: string,
  dba: string,
  tipo: string,
  count: number,
  studentId: string,
): string {
  const gameTypeDescriptions: Record<string, string> = {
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
TIPO DE JUEGO: ${gameTypeDescriptions[tipo] || tipo}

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

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const authHeader = req.headers.get("Authorization");
    if (!authHeader?.startsWith("Bearer ")) {
      return json({ error: "Unauthorized" }, 401);
    }

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_ANON_KEY")!,
      { global: { headers: { Authorization: authHeader } } },
    );

    const token = authHeader.replace("Bearer ", "");
    const { data: claims, error: claimsErr } = await supabase.auth.getClaims(token);
    if (claimsErr || !claims?.claims?.sub) {
      return json({ error: "Unauthorized" }, 401);
    }

    const body = await req.json();
    const { materia, grado, dba, tipo, studentId } = body;

    if (!materia || !grado || !dba || !tipo || !studentId) {
      return json({ error: "Faltan campos requeridos" }, 400);
    }

    const apiKey = Deno.env.get("ANTHROPIC_API_KEY");
    if (!apiKey) {
      return json({ error: "ANTHROPIC_API_KEY no configurada en el servidor" }, 500);
    }

    const response = await fetch(ANTHROPIC_API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": apiKey,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify({
        model: "claude-sonnet-4-6",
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
      return json({ error: `Error Anthropic API: ${response.status} ${errorText}` }, 502);
    }

    const data = await response.json();
    const text = data.content[0].text;
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      return json({ error: "No se pudo extraer JSON de la respuesta" }, 502);
    }

    const parsed = JSON.parse(jsonMatch[0]);
    return json({ preguntas: parsed.preguntas });
  } catch (e) {
    return json({ error: (e as Error).message }, 500);
  }
});

function json(data: unknown, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}
