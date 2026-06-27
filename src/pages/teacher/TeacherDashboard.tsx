import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { AppShell, NavItem } from "@/components/app/AppShell";
import { Home, Users, FileText, BarChart3, Plus, Download, Sparkles, ChevronRight, AlertTriangle, Loader2, BookOpen, Gamepad2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { useAuth } from "@/hooks/useAuth";
import { useActividades, useCursos, useEstudiantesCurso, useMaterias, generarJuegoParaEstudiante } from "@/hooks/useData";
import { generarJuego } from "@/lib/ai-service";
import { supabase } from "@/integrations/supabase/client";
import { cn } from "@/lib/utils";
import type { GameType } from "@/lib/types";

const nav: NavItem[] = [
  { to: "/app/teacher", label: "Inicio", icon: Home },
  { to: "/app/teacher/students", label: "Estudiantes", icon: Users },
  { to: "/app/teacher/reports", label: "Reportes", icon: BarChart3 },
  { to: "/app/teacher/guides", label: "Guías", icon: FileText },
];

const gameTypes: { value: GameType; label: string; icon: string; desc: string }[] = [
  { value: "quiz", label: "Opción múltiple", icon: "📝", desc: "Preguntas con 4 opciones" },
  { value: "flashcards", label: "Flashcards", icon: "🃏", desc: "Término y definición" },
  { value: "dragdrop", label: "Arrastrar", icon: "✋", desc: "Clasificar en categorías" },
  { value: "fillblank", label: "Completar", icon: "✍️", desc: "Llenar espacios" },
  { value: "orderwords", label: "Ordenar", icon: "🔤", desc: "Ordenar palabras" },
  { value: "matchcolumns", label: "Relacionar", icon: "🔗", desc: "Unir columnas" },
  { value: "truefalse", label: "V/F justificado", icon: "✅", desc: "Verdadero/Falso" },
];

const TeacherDashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [showCreate, setShowCreate] = useState(false);
  const [createStep, setCreateStep] = useState(0);
  const [generating, setGenerating] = useState(false);

  const { data: cursos } = useCursos(user?.id);
  const { data: actividades, refetch: refetchActividades } = useActividades(user?.id);
  const { data: materias } = useMaterias();
  const [selectedCurso, setSelectedCurso] = useState<string>("");
  const { data: estudiantes } = useEstudiantesCurso(selectedCurso || undefined);

  const [formData, setFormData] = useState({
    titulo: "",
    materia_id: "",
    curso_id: "",
    dba: "",
    tipo: "quiz" as GameType,
    descripcion: "",
  });

  const cursoMaterias = selectedCurso
    ? (() => {
        const curso = cursos.find((c) => c.id === selectedCurso);
        return curso ? materias.filter((m) => m.grado === curso.grado) : [];
      })()
    : [];

  const handleCreateActividad = async () => {
    if (!user || !formData.curso_id || !formData.materia_id) return;
    setGenerating(true);

    const materia = materias.find((m) => m.id === formData.materia_id);
    const curso = cursos.find((c) => c.id === formData.curso_id);

    const { data: actividad } = await supabase
      .from("actividades")
      .insert({
        docente_id: user.id,
        materia_id: formData.materia_id,
        curso_id: formData.curso_id,
        titulo: formData.titulo,
        descripcion: formData.descripcion,
        dba: formData.dba,
        tipo: formData.tipo,
      })
      .select()
      .single();

    if (!actividad || !materia || !curso) {
      setGenerating(false);
      return;
    }

    for (const est of estudiantes) {
      try {
        const preguntas = await generarJuego(
          materia.nombre,
          curso.grado,
          formData.dba,
          formData.tipo,
          est.id,
        );
        await generarJuegoParaEstudiante(actividad.id, est.id, formData.tipo, preguntas);
      } catch (e) {
        console.error(`Error generando juego para ${est.full_name}:`, e);
      }
    }

    setGenerating(false);
    setShowCreate(false);
    setCreateStep(0);
    setFormData({ titulo: "", materia_id: "", curso_id: "", dba: "", tipo: "quiz", descripcion: "" });
    refetchActividades();
  };

  const estudiantesRiesgo = estudiantes.filter((e) => {
    const actEst = actividades.filter((a) => a.curso_id === selectedCurso);
    return actEst.length > 0;
  });

  return (
    <AppShell nav={nav} roleLabel="Docente" roleColor="duo" userName={user?.user_metadata?.full_name || ""}>
      <div className="space-y-8 animate-fade-in-up">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-3xl md:text-4xl font-extrabold text-[#1A1A2E]">Panel docente</h1>
            <p className="text-gray-500 mt-1">Gestiona actividades y sigue el progreso de tus estudiantes</p>
          </div>
          <Button
            onClick={() => setShowCreate(true)}
            className="bg-[#58CC02] hover:bg-[#3F9E00] text-white font-bold shadow-[0_4px_0_0_#3F9E00] active:translate-y-1 active:shadow-none rounded-xl"
          >
            <Plus className="h-4 w-4 mr-2" /> Nueva actividad
          </Button>
        </div>

        {showCreate && (
          <div className="bg-white rounded-3xl border-2 border-gray-100 shadow-[0_2px_12px_rgba(0,0,0,0.06)] p-6 animate-fade-in-up">
            <h2 className="text-xl font-extrabold text-[#1A1A2E] mb-4">Crear actividad con IA</h2>

            {createStep === 0 && (
              <div className="space-y-4">
                <div>
                  <label className="text-sm font-bold text-gray-500 mb-1 block">Título de la actividad</label>
                  <Input
                    value={formData.titulo}
                    onChange={(e) => setFormData({ ...formData, titulo: e.target.value })}
                    placeholder="Ej: Repaso de fracciones"
                    className="rounded-xl border-2 border-gray-200"
                  />
                </div>
                <div>
                  <label className="text-sm font-bold text-gray-500 mb-1 block">Curso</label>
                  <select
                    value={formData.curso_id}
                    onChange={(e) => { setSelectedCurso(e.target.value); setFormData({ ...formData, curso_id: e.target.value }); }}
                    className="w-full rounded-xl border-2 border-gray-200 p-3 font-semibold"
                  >
                    <option value="">Seleccionar curso</option>
                    {cursos.map((c) => <option key={c.id} value={c.id}>{c.nombre} ({c.grado})</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-sm font-bold text-gray-500 mb-1 block">Materia</label>
                  <select
                    value={formData.materia_id}
                    onChange={(e) => setFormData({ ...formData, materia_id: e.target.value })}
                    className="w-full rounded-xl border-2 border-gray-200 p-3 font-semibold"
                    disabled={!selectedCurso}
                  >
                    <option value="">Seleccionar materia</option>
                    {cursoMaterias.map((m) => <option key={m.id} value={m.id}>{m.icono} {m.nombre}</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-sm font-bold text-gray-500 mb-1 block">DBA a trabajar</label>
                  <Input
                    value={formData.dba}
                    onChange={(e) => setFormData({ ...formData, dba: e.target.value })}
                    placeholder="Ej: DBA 3 - Operaciones básicas"
                    className="rounded-xl border-2 border-gray-200"
                  />
                </div>
                <div>
                  <label className="text-sm font-bold text-gray-500 mb-1 block">Descripción (opcional)</label>
                  <Input
                    value={formData.descripcion}
                    onChange={(e) => setFormData({ ...formData, descripcion: e.target.value })}
                    placeholder="Instrucciones para los estudiantes"
                    className="rounded-xl border-2 border-gray-200"
                  />
                </div>
                <Button
                  onClick={() => setCreateStep(1)}
                  disabled={!formData.titulo || !formData.curso_id || !formData.materia_id || !formData.dba}
                  className="bg-[#1CB0F6] hover:bg-[#0D8EC4] shadow-[0_4px_0_0_#0D8EC4] active:translate-y-1 active:shadow-none font-bold"
                >
                  Siguiente: elegir tipo de juego
                </Button>
              </div>
            )}

            {createStep === 1 && (
              <div className="space-y-4">
                <label className="text-sm font-bold text-gray-500 mb-2 block">Tipo de juego</label>
                <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
                  {gameTypes.map((gt) => (
                    <button
                      key={gt.value}
                      onClick={() => setFormData({ ...formData, tipo: gt.value })}
                      className={cn(
                        "p-4 rounded-2xl border-2 text-left transition-all",
                        formData.tipo === gt.value
                          ? "border-[#58CC02] bg-[#E5F5D6]"
                          : "border-gray-200 hover:border-[#58CC02]",
                      )}
                    >
                      <div className="text-2xl mb-1">{gt.icon}</div>
                      <div className="font-extrabold text-sm text-[#1A1A2E]">{gt.label}</div>
                      <div className="text-xs text-gray-500">{gt.desc}</div>
                    </button>
                  ))}
                </div>
                <div className="flex gap-3">
                  <Button variant="outline" onClick={() => setCreateStep(0)} className="font-bold rounded-xl">Atrás</Button>
                  <Button
                    onClick={handleCreateActividad}
                    disabled={generating}
                    className="flex-1 bg-[#58CC02] hover:bg-[#3F9E00] shadow-[0_4px_0_0_#3F9E00] active:translate-y-1 active:shadow-none font-bold rounded-xl"
                  >
                    {generating ? (
                      <><Loader2 className="h-5 w-5 animate-spin mr-2" /> Generando juegos con IA...</>
                    ) : (
                      `Generar para ${estudiantes.length} estudiantes`
                    )}
                  </Button>
                </div>
              </div>
            )}
          </div>
        )}

        <div className="grid sm:grid-cols-3 gap-5">
          <div className="bg-white rounded-3xl p-5 border-2 border-gray-100 shadow-[0_2px_12px_rgba(0,0,0,0.06)]">
            <div className="text-xs text-gray-500 font-bold uppercase tracking-wider">Actividades activas</div>
            <div className="text-4xl font-extrabold text-[#58CC02] mt-2">{actividades.filter((a) => a.activa).length}</div>
          </div>
          <div className="bg-white rounded-3xl p-5 border-2 border-gray-100 shadow-[0_2px_12px_rgba(0,0,0,0.06)]">
            <div className="text-xs text-gray-500 font-bold uppercase tracking-wider">Cursos a cargo</div>
            <div className="text-4xl font-extrabold text-[#FFC800] mt-2">{cursos.length}</div>
          </div>
          <div className="bg-white rounded-3xl p-5 border-2 border-gray-100 shadow-[0_2px_12px_rgba(0,0,0,0.06)]">
            <div className="text-xs text-gray-500 font-bold uppercase tracking-wider">Estudiantes</div>
            <div className="text-4xl font-extrabold text-[#1CB0F6] mt-2">{estudiantes.length}</div>
          </div>
        </div>

        <div className="grid lg:grid-cols-2 gap-6">
          <div className="bg-white rounded-3xl p-6 border-2 border-gray-100 shadow-[0_2px_12px_rgba(0,0,0,0.06)]">
            <h2 className="font-extrabold text-lg text-[#1A1A2E] mb-4">Actividades recientes</h2>
            {actividades.length === 0 ? (
              <p className="text-gray-400 text-sm">No hay actividades aún. Crea la primera.</p>
            ) : (
              <div className="space-y-3">
                {actividades.slice(0, 5).map((act) => (
                  <div key={act.id} className="flex items-center gap-3 p-3 rounded-2xl hover:bg-gray-50 transition-colors">
                    <div className="text-2xl">{gameTypes.find((g) => g.value === act.tipo)?.icon || "📝"}</div>
                    <div className="flex-1 min-w-0">
                      <div className="font-bold text-sm text-[#1A1A2E] truncate">{act.titulo}</div>
                      <div className="text-xs text-gray-400">{act.materia?.nombre || ""} &middot; {act.dba}</div>
                    </div>
                    <span className={`text-xs font-bold px-2 py-1 rounded-full ${act.activa ? "bg-[#E5F5D6] text-[#58CC02]" : "bg-gray-100 text-gray-400"}`}>
                      {act.activa ? "Activa" : "Inactiva"}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="bg-gradient-to-br from-[#FFC800] to-[#FFD633] rounded-3xl p-6 shadow-[0_4px_0_0_#D4A300]">
            <Sparkles className="h-8 w-8 text-[#3C3C3C] mb-3" />
            <h2 className="text-xl font-extrabold text-[#3C3C3C]">IA educativa</h2>
            <p className="text-[#3C3C3C]/80 text-sm mt-1 leading-relaxed">
              Crea actividades con IA generativa. Cada estudiante recibe una versión única del juego, imposible de copiar.
            </p>
            <div className="flex flex-wrap gap-2 mt-3">
              {gameTypes.slice(0, 4).map((gt) => (
                <span key={gt.value} className="px-2 py-1 bg-white/60 rounded-lg text-xs font-bold text-[#3C3C3C]">
                  {gt.icon} {gt.label}
                </span>
              ))}
            </div>
            <Button onClick={() => setShowCreate(true)} variant="secondary" size="sm" className="mt-4 bg-white text-[#3C3C3C] font-bold shadow-[0_3px_0_0_#D4A300] active:translate-y-1 active:shadow-none">
              Crear actividad
            </Button>
          </div>
        </div>
      </div>
    </AppShell>
  );
};

export default TeacherDashboard;
