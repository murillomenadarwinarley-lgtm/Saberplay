// Contratos compartidos entre frontend y edge functions.
// Importar desde el frontend con: import type { ... } from "@/../backend/utils/types";

export interface AnswerInput {
  dba: string;
  competency?: string;
  questionId?: string;
  selectedIndex: number;
  correct: boolean;
  timeMs?: number;
}

export interface AnalyzeRequest {
  answers: AnswerInput[];
  durationSeconds?: number;
}

export interface DbaBreakdown {
  ok: number;
  total: number;
  accuracy: number;
}

export interface AnalyzeResponse {
  resultId: string;
  score: number;
  total: number;
  percentage: number;
  byDba: Record<string, DbaBreakdown>;
  strengths: string[];
  weaknesses: string[];
}

export interface WeaknessesResponse {
  weaknesses: Array<{ dba: string; accuracy: number; attempts: number }>;
}

export interface ReportSession {
  id: string;
  createdAt: string;
  score: number;
  total: number;
  percentage: number;
}

export interface ReportResponse {
  summary: {
    sessionsCount: number;
    avgPercentage: number;
    bestPercentage: number;
    totalAnswers: number;
  };
  sessions: ReportSession[];
  byDba: Record<string, DbaBreakdown>;
  recommendations: string[];
}
