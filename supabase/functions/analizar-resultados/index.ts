// EduPlay v3 — Edge Function: analizar-resultados
// Recibe las respuestas de una sesión y persiste resultado + métricas.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.95.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

interface AnswerInput {
  dba: string;
  competency?: string;
  questionId?: string;
  selectedIndex: number;
  correct: boolean;
  timeMs?: number;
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
    const userId = claims.claims.sub as string;

    const body = (await req.json()) as {
      answers: AnswerInput[];
      durationSeconds?: number;
    };

    if (!Array.isArray(body.answers) || body.answers.length === 0) {
      return json({ error: "answers requerido" }, 400);
    }

    // Cálculos
    const total = body.answers.length;
    const score = body.answers.filter((a) => a.correct).length;
    const percentage = Number(((score / total) * 100).toFixed(2));

    const byDba: Record<string, { ok: number; total: number; accuracy: number }> = {};
    for (const a of body.answers) {
      byDba[a.dba] ??= { ok: 0, total: 0, accuracy: 0 };
      byDba[a.dba].total++;
      if (a.correct) byDba[a.dba].ok++;
    }
    for (const k of Object.keys(byDba)) {
      byDba[k].accuracy = Number(((byDba[k].ok / byDba[k].total) * 100).toFixed(2));
    }
    const strengths = Object.entries(byDba)
      .filter(([, v]) => v.accuracy >= 70)
      .map(([k]) => k);
    const weaknesses = Object.entries(byDba)
      .filter(([, v]) => v.accuracy < 70)
      .map(([k]) => k);

    // Persistir resultado
    const { data: result, error: insErr } = await supabase
      .from("results")
      .insert({
        user_id: userId,
        score,
        total,
        percentage,
        duration_seconds: body.durationSeconds ?? null,
        strengths,
        weaknesses,
        by_dba: byDba,
      })
      .select("id")
      .single();
    if (insErr) return json({ error: insErr.message }, 400);

    // Persistir respuestas
    const answersRows = body.answers.map((a) => ({
      result_id: result.id,
      user_id: userId,
      dba: a.dba,
      competency: a.competency ?? null,
      question_id: a.questionId ?? null,
      selected_index: a.selectedIndex,
      correct: a.correct,
      time_ms: a.timeMs ?? null,
    }));
    await supabase.from("result_answers").insert(answersRows);

    // Upsert métricas acumuladas por DBA
    for (const [dba, v] of Object.entries(byDba)) {
      const { data: existing } = await supabase
        .from("performance_metrics")
        .select("id, attempts, correct")
        .eq("user_id", userId)
        .eq("dba", dba)
        .maybeSingle();

      const attempts = (existing?.attempts ?? 0) + v.total;
      const correct = (existing?.correct ?? 0) + v.ok;
      const accuracy = Number(((correct / attempts) * 100).toFixed(2));

      if (existing) {
        await supabase
          .from("performance_metrics")
          .update({ attempts, correct, accuracy, last_updated: new Date().toISOString() })
          .eq("id", existing.id);
      } else {
        await supabase.from("performance_metrics").insert({
          user_id: userId,
          dba,
          attempts,
          correct,
          accuracy,
        });
      }
    }

    return json({
      resultId: result.id,
      score,
      total,
      percentage,
      byDba,
      strengths,
      weaknesses,
    });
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
