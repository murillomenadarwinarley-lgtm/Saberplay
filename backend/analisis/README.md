# Módulo de análisis académico

Funciones desplegadas como Supabase Edge Functions. Reciben respuestas crudas
del frontend y devuelven métricas listas para mostrar.

## `analizar-resultados`

- Calcula puntaje, porcentaje, agrupa aciertos por DBA, separa fortalezas
  (≥70%) y debilidades (<70%).
- Persiste una fila en `results` y N filas en `result_answers`.
- Hace `upsert` en `performance_metrics` para acumular por DBA.
- Requiere JWT del estudiante.

Código: `supabase/functions/analizar-resultados/index.ts`

## `detectar-debilidades`

- Lee `performance_metrics` del usuario (o del que se indique si es docente).
- Devuelve los DBA con accuracy < 70% ordenados por menor desempeño.

Código: `supabase/functions/detectar-debilidades/index.ts`
