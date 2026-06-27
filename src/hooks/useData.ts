import { useEffect, useState, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import type { Materia, Curso, Actividad, JuegoGenerado, Logro, LogroEstudiante, Diagnostico, GameType } from "@/lib/types";

export function useMaterias(grado?: string) {
  const [data, setData] = useState<Materia[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let query = supabase.from("materias").select("*");
    if (grado) query = query.eq("grado", grado);
    query.order("nombre").then(({ data: d }) => {
      setData((d ?? []) as Materia[]);
      setLoading(false);
    });
  }, [grado]);

  return { data, loading };
}

export function useCursos(docenteId?: string) {
  const [data, setData] = useState<Curso[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let query = supabase.from("cursos").select("*");
    if (docenteId) query = query.eq("docente_id", docenteId);
    query.then(({ data: d }) => {
      setData((d ?? []) as Curso[]);
      setLoading(false);
    });
  }, [docenteId]);

  return { data, loading };
}

export function useActividades(docenteId?: string) {
  const [data, setData] = useState<Actividad[]>([]);
  const [loading, setLoading] = useState(true);

  const fetch = useCallback(() => {
    let query = supabase.from("actividades").select("*, materia:materias(*), curso:cursos(*)");
    if (docenteId) query = query.eq("docente_id", docenteId);
    query.order("fecha_asignacion", { ascending: false }).then(({ data: d }) => {
      setData((d ?? []) as unknown as Actividad[]);
      setLoading(false);
    });
  }, [docenteId]);

  useEffect(() => { fetch(); }, [fetch]);

  return { data, loading, refetch: fetch };
}

export function useJuegos(estudianteId?: string) {
  const [data, setData] = useState<JuegoGenerado[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!estudianteId) { setLoading(false); return; }
    supabase
      .from("juegos_generados")
      .select("*, actividad:actividades(*, materia:materias(*))")
      .eq("estudiante_id", estudianteId)
      .order("created_at", { ascending: false })
      .then(({ data: d }) => {
        setData((d ?? []) as unknown as JuegoGenerado[]);
        setLoading(false);
      });
  }, [estudianteId]);

  return { data, loading };
}

export function useLogros(estudianteId?: string) {
  const [logros, setLogros] = useState<Logro[]>([]);
  const [obtenidos, setObtenidos] = useState<LogroEstudiante[]>([]);

  useEffect(() => {
    let cancelled = false;
    supabase.from("logros").select("*").then(({ data: d }) => {
      if (!cancelled) setLogros((d ?? []) as Logro[]);
    });
    if (estudianteId) {
      supabase
        .from("logros_estudiante")
        .select("*, logro:logros(*)")
        .eq("estudiante_id", estudianteId)
        .then(({ data: d }) => {
          if (!cancelled) setObtenidos((d ?? []) as unknown as LogroEstudiante[]);
        });
    }
    return () => { cancelled = true; };
  }, [estudianteId]);

  return { logros, obtenidos };
}

export function useEstudiantesCurso(cursoId?: string) {
  const [data, setData] = useState<{ id: string; full_name: string; grade: string }[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!cursoId) { setLoading(false); return; }
    supabase
      .from("estudiantes_curso")
      .select("estudiante_id, profiles:estudiante_id(full_name, grade)")
      .eq("curso_id", cursoId)
      .then(({ data: d }) => {
        const mapped = (d ?? []).map((r: { estudiante_id: string; profiles: { full_name: string; grade: string } | null }) => ({
          id: r.estudiante_id,
          full_name: r.profiles?.full_name || "Desconocido",
          grade: r.profiles?.grade || "",
        }));
        setData(mapped);
        setLoading(false);
      });
  }, [cursoId]);

  return { data, loading };
}

export async function saveGameResult(
  juegoId: string,
  estudianteId: string,
  score: number,
  total: number,
  tiempo: number,
) {
  await supabase
    .from("juegos_generados")
    .update({ completado: true, score, total, tiempo_segundos: tiempo, completed_at: new Date().toISOString() })
    .eq("id", juegoId);

  await supabase.from("results").insert({
    user_id: estudianteId,
    score,
    total,
    percentage: total > 0 ? Math.round((score / total) * 100) : 0,
    duration_seconds: tiempo,
    strengths: [],
    weaknesses: [],
    by_dba: {},
  });
}

export async function checkAndAwardLogros(estudianteId: string) {
  const { data: juegos } = await supabase
    .from("juegos_generados")
    .select("*")
    .eq("estudiante_id", estudianteId)
    .eq("completado", true);

  const totalJuegos = juegos?.length ?? 0;

  const { data: existingLogros } = await supabase
    .from("logros_estudiante")
    .select("logro_id")
    .eq("estudiante_id", estudianteId);

  const existingIds = new Set((existingLogros ?? []).map((l: { logro_id: string }) => l.logro_id));

  const { data: allLogros } = await supabase.from("logros").select("*");

  const toAward: string[] = [];

  for (const logro of (allLogros ?? []) as Logro[]) {
    if (existingIds.has(logro.id)) continue;
    const cond = logro.condicion as Record<string, unknown>;
    if (cond.type === "games_completed" && totalJuegos >= (cond.count as number)) {
      toAward.push(logro.id);
    }
  }

  for (const logroId of toAward) {
    await supabase.from("logros_estudiante").insert({ estudiante_id: estudianteId, logro_id: logroId });
  }

  return toAward.length;
}

export async function generarJuegoParaEstudiante(
  actividadId: string,
  estudianteId: string,
  tipo: GameType,
  preguntas: unknown[],
) {
  const { data: existing } = await supabase
    .from("juegos_generados")
    .select("id")
    .eq("actividad_id", actividadId)
    .eq("estudiante_id", estudianteId)
    .maybeSingle();

  if (existing) return existing;

  const { data } = await supabase
    .from("juegos_generados")
    .insert({
      actividad_id: actividadId,
      estudiante_id: estudianteId,
      tipo,
      preguntas: preguntas,
    })
    .select()
    .single();

  return data;
}
