// EduPlay v3 — Edge Function: generar-reporte
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.95.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  try {
    const authHeader = req.headers.get("Authorization");
    if (!authHeader?.startsWith("Bearer ")) return json({ error: "Unauthorized" }, 401);

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_ANON_KEY")!,
      { global: { headers: { Authorization: authHeader } } },
    );

    const token = authHeader.replace("Bearer ", "");
    const { data: claims, error } = await supabase.auth.getClaims(token);
    if (error || !claims?.claims?.sub) return json({ error: "Unauthorized" }, 401);

    const body = await safeJson(req);
    const targetUserId = (body?.userId as string) || (claims.claims.sub as string);
    const from = body?.from as string | undefined;
    const to = body?.to as string | undefined;

    let q = supabase
      .from("results")
      .select("id, created_at, score, total, percentage, by_dba")
      .eq("user_id", targetUserId)
      .order("created_at", { ascending: false })
      .limit(50);
    if (from) q = q.gte("created_at", from);
    if (to) q = q.lte("created_at", to);

    const { data: results, error: rErr } = await q;
    if (rErr) return json({ error: rErr.message }, 400);

    const sessions = (results ?? []).map((r) => ({
      id: r.id,
      createdAt: r.created_at,
      score: r.score,
      total: r.total,
      percentage: Number(r.percentage),
    }));

    // Agregado por DBA combinando todas las sesiones
    const byDba: Record<string, { ok: number; total: number; accuracy: number }> = {};
    for (const r of results ?? []) {
      const map = (r.by_dba ?? {}) as Record<string, { ok: number; total: number }>;
      for (const [dba, v] of Object.entries(map)) {
        byDba[dba] ??= { ok: 0, total: 0, accuracy: 0 };
        byDba[dba].ok += v.ok;
        byDba[dba].total += v.total;
      }
    }
    for (const k of Object.keys(byDba)) {
      byDba[k].accuracy = Number(((byDba[k].ok / byDba[k].total) * 100).toFixed(2));
    }

    const sessionsCount = sessions.length;
    const avgPercentage = sessionsCount
      ? Number((sessions.reduce((s, x) => s + x.percentage, 0) / sessionsCount).toFixed(2))
      : 0;
    const bestPercentage = sessionsCount ? Math.max(...sessions.map((s) => s.percentage)) : 0;
    const totalAnswers = sessions.reduce((s, x) => s + x.total, 0);

    const recommendations = Object.entries(byDba)
      .filter(([, v]) => v.accuracy < 70)
      .sort((a, b) => a[1].accuracy - b[1].accuracy)
      .slice(0, 3)
      .map(([dba, v]) => `Reforzar ${dba} (precisión ${v.accuracy}%).`);

    return json({
      summary: { sessionsCount, avgPercentage, bestPercentage, totalAnswers },
      sessions,
      byDba,
      recommendations,
    });
  } catch (e) {
    return json({ error: (e as Error).message }, 500);
  }
});

async function safeJson(req: Request): Promise<Record<string, unknown> | null> {
  try { return await req.json(); } catch { return null; }
}
function json(data: unknown, status = 200) {
  return new Response(JSON.stringify(data), {
    status, headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}
