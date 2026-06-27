export type GameType = 'quiz' | 'flashcards' | 'dragdrop' | 'fillblank' | 'orderwords' | 'matchcolumns' | 'truefalse';

export interface Materia {
  id: string;
  nombre: string;
  grado: string;
  dba_codes: string[];
  icono: string;
  color: string;
}

export interface Curso {
  id: string;
  nombre: string;
  grado: string;
  institucion: string;
  docente_id: string;
  created_at: string;
}

export interface Actividad {
  id: string;
  docente_id: string;
  materia_id: string;
  curso_id: string;
  titulo: string;
  descripcion: string | null;
  dba: string;
  tipo: GameType;
  fecha_asignacion: string;
  fecha_vencimiento: string | null;
  activa: boolean;
  materia?: Materia;
  curso?: Curso;
}

export interface JuegoGenerado {
  id: string;
  actividad_id: string;
  estudiante_id: string;
  tipo: GameType;
  preguntas: PreguntaJuego[];
  completado: boolean;
  score: number;
  total: number;
  tiempo_segundos: number;
  created_at: string;
  completed_at: string | null;
  actividad?: Actividad;
}

export type PreguntaJuego = PreguntaQuiz | PreguntaFlashcard | PreguntaDragDrop | PreguntaFillBlank | PreguntaOrderWords | PreguntaMatchColumns | PreguntaTrueFalse;

export interface PreguntaQuiz {
  tipo: 'quiz';
  pregunta: string;
  opciones: string[];
  correcta: number;
  explicacion?: string;
}

export interface PreguntaFlashcard {
  tipo: 'flashcards';
  front: string;
  back: string;
}

export interface PreguntaDragDrop {
  tipo: 'dragdrop';
  instruccion: string;
  items: string[];
  categorias: string[];
  respuestas: Record<string, string>;
}

export interface PreguntaFillBlank {
  tipo: 'fillblank';
  oracion: string;
  blanks: string[];
  opciones: string[][];
  respuestas: string[];
}

export interface PreguntaOrderWords {
  tipo: 'orderwords';
  instruccion: string;
  palabras: string[];
  respuesta_correcta: string[];
}

export interface PreguntaMatchColumns {
  tipo: 'matchcolumns';
  instruccion: string;
  columna_a: string[];
  columna_b: string[];
  pares_correctos: [number, number][];
}

export interface PreguntaTrueFalse {
  tipo: 'truefalse';
  afirmacion: string;
  correcta: boolean;
  justificacion: string;
  opciones_justificacion?: string[];
  justificacion_correcta?: number;
}

export interface Logro {
  id: string;
  nombre: string;
  descripcion: string;
  icono: string;
  condicion: Record<string, unknown>;
}

export interface LogroEstudiante {
  id: string;
  estudiante_id: string;
  logro_id: string;
  fecha: string;
  logro?: Logro;
}

export interface Diagnostico {
  id: string;
  estudiante_id: string;
  materia_id: string;
  nivel_detectado: string;
  puntaje: number;
  total: number;
  respuestas: unknown[];
}
