# Backend lógico de EduPlay Colombia

Esta carpeta documenta y agrupa la **lógica de negocio** (analítica académica,
reportes, utilidades) que vive en **Supabase Edge Functions**. El frontend
(React + Vite) nunca calcula resultados ni detecta debilidades por sí mismo:
delega esas operaciones invocando funciones del backend.

## Estructura

```
backend/
├── analisis/        → analizar-resultados, detectar-debilidades
├── reportes/        → generar-reporte
└── utils/           → tipos compartidos (TS) y helpers
```

Las funciones están **desplegadas** en `supabase/functions/<nombre>/index.ts`
(Lovable Cloud las despliega automáticamente). Los archivos de esta carpeta
son la **referencia lógica y los contratos** (tipos, ejemplos de uso).

## Contratos públicos

| Función | Path edge | Entrada | Salida |
|---|---|---|---|
| Analizar resultados | `analizar-resultados` | `{ answers: Answer[], durationSeconds? }` | `{ resultId, score, total, percentage, byDba, strengths, weaknesses }` |
| Detectar debilidades | `detectar-debilidades` | `{ userId? }` | `{ weaknesses: { dba, accuracy, attempts }[] }` |
| Generar reporte | `generar-reporte` | `{ userId?, from?, to? }` | `{ summary, sessions, byDba, recommendations }` |

## Ejemplo de invocación desde el frontend

```ts
import { supabase } from "@/integrations/supabase/client";

const { data, error } = await supabase.functions.invoke("analizar-resultados", {
  body: { answers, durationSeconds: 120 },
});
```

Todas las funciones validan el JWT del usuario, aplican las RLS y devuelven
JSON con `corsHeaders`.
