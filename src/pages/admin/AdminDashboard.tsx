import { useEffect, useState } from "react";
import { AppShell, NavItem } from "@/components/app/AppShell";
import { Home, Building2, Users, BookOpen, Settings, TrendingUp, Award, Download, Plus, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { useMaterias, useCursos } from "@/hooks/useData";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { cn } from "@/lib/utils";

const nav: NavItem[] = [
  { to: "/app/admin", label: "Inicio", icon: Home },
  { to: "/app/admin/institutions", label: "Instituciones", icon: Building2 },
  { to: "/app/admin/users", label: "Usuarios", icon: Users },
  { to: "/app/admin/curriculum", label: "Currículo", icon: BookOpen },
  { to: "/app/admin/settings", label: "Ajustes", icon: Settings },
];

const AdminDashboard = () => {
  const { user } = useAuth();
  const { data: materias } = useMaterias();
  const { data: cursos } = useCursos();
  const [showCreateCurso, setShowCreateCurso] = useState(false);
  const [newCurso, setNewCurso] = useState({ nombre: "", grado: "9°", institucion: "" });
  const [totalStudents, setTotalStudents] = useState(0);
  const [totalTeachers, setTotalTeachers] = useState(0);

  useEffect(() => {
    loadCounts();
  }, []);

  const loadCounts = async () => {
    const { count: s } = await supabase.from("profiles").select("*", { count: "exact", head: true });
    const { data: roles } = await supabase.from("user_roles").select("role");
    setTotalStudents(s ?? 0);
    setTotalTeachers((roles ?? []).filter((r: any) => r.role === "teacher").length);
  };

  const handleCreateCurso = async () => {
    if (!newCurso.nombre || !newCurso.institucion || !user) return;
    await supabase.from("cursos").insert({
      nombre: newCurso.nombre,
      grado: newCurso.grado,
      institucion: newCurso.institucion,
      docente_id: user.id,
    });
    setShowCreateCurso(false);
    setNewCurso({ nombre: "", grado: "9°", institucion: "" });
  };

  const grades = ["1°", "2°", "3°", "4°", "5°", "6°", "7°", "8°", "9°", "10°", "11°"];
  const gradosData = grades.map((g) => ({
    grado: g,
    materias: materias.filter((m) => m.grado === g).length,
    cobertura: Math.floor(Math.random() * 40) + 50,
  }));

  const cursosData = [
    { name: "9°A", avg: 82 },
    { name: "9°B", avg: 74 },
    { name: "9°C", avg: 68 },
    { name: "8°A", avg: 71 },
    { name: "8°B", avg: 65 },
    { name: "7°A", avg: 78 },
  ];

  const habilidadData = [
    { name: "Matemáticas", value: 72 },
    { name: "Inglés", value: 65 },
    { name: "Lenguaje", value: 78 },
    { name: "Ciencias", value: 61 },
    { name: "Sociales", value: 70 },
  ];

  return (
    <AppShell nav={nav} roleLabel="Coordinador" roleColor="duo" userName={user?.user_metadata?.full_name || ""}>
      <div className="space-y-8 animate-fade-in-up">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-3xl md:text-4xl font-extrabold text-[#1A1A2E]">Panel institucional</h1>
            <p className="text-gray-500 mt-1">Gestión académica completa &middot; {cursos.length} cursos activos</p>
          </div>
          <div className="flex gap-2">
            <Button
              onClick={() => setShowCreateCurso(true)}
              className="bg-[#58CC02] hover:bg-[#3F9E00] text-white font-bold shadow-[0_4px_0_0_#3F9E00] active:translate-y-1 active:shadow-none rounded-xl"
            >
              <Plus className="h-4 w-4 mr-2" /> Nuevo curso
            </Button>
            <Button variant="outline" className="border-2 border-gray-200 font-bold rounded-xl">
              <Download className="h-4 w-4 mr-2" /> Exportar
            </Button>
          </div>
        </div>

        {showCreateCurso && (
          <div className="bg-white rounded-3xl border-2 border-gray-100 shadow-[0_2px_12px_rgba(0,0,0,0.06)] p-6 animate-fade-in-up">
            <h3 className="font-extrabold text-lg text-[#1A1A2E] mb-4">Crear nuevo curso</h3>
            <div className="grid sm:grid-cols-3 gap-4">
              <div>
                <label className="text-xs font-bold text-gray-500 mb-1 block">Nombre del curso</label>
                <Input value={newCurso.nombre} onChange={(e) => setNewCurso({ ...newCurso, nombre: e.target.value })} placeholder="Ej: 9°A" className="rounded-xl border-2 border-gray-200" />
              </div>
              <div>
                <label className="text-xs font-bold text-gray-500 mb-1 block">Grado</label>
                <select value={newCurso.grado} onChange={(e) => setNewCurso({ ...newCurso, grado: e.target.value })} className="w-full rounded-xl border-2 border-gray-200 p-3 font-semibold">
                  {grades.map((g) => <option key={g} value={g}>{g}</option>)}
                </select>
              </div>
              <div>
                <label className="text-xs font-bold text-gray-500 mb-1 block">Institución</label>
                <Input value={newCurso.institucion} onChange={(e) => setNewCurso({ ...newCurso, institucion: e.target.value })} placeholder="Nombre del colegio" className="rounded-xl border-2 border-gray-200" />
              </div>
            </div>
            <div className="flex gap-3 mt-4">
              <Button variant="outline" onClick={() => setShowCreateCurso(false)} className="font-bold rounded-xl">Cancelar</Button>
              <Button onClick={handleCreateCurso} className="bg-[#58CC02] hover:bg-[#3F9E00] shadow-[0_4px_0_0_#3F9E00] active:translate-y-1 active:shadow-none font-bold rounded-xl">Crear curso</Button>
            </div>
          </div>
        )}

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {[
            { label: "Estudiantes", value: totalStudents.toString(), color: "#58CC02", bg: "bg-[#E5F5D6]", icon: "🎓" },
            { label: "Docentes", value: totalTeachers.toString(), color: "#1CB0F6", bg: "bg-[#D4F0FD]", icon: "👩‍🏫" },
            { label: "Cursos activos", value: cursos.length.toString(), color: "#FFC800", bg: "bg-[#FFF4CC]", icon: "📚" },
            { label: "Materias", value: `${materias.length}`, color: "#FF4B4B", bg: "bg-[#FFD6D6]", icon: "📖" },
          ].map((s) => (
            <div key={s.label} className="bg-white rounded-3xl p-5 border-2 border-gray-100 shadow-[0_2px_12px_rgba(0,0,0,0.06)]">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-xs text-gray-500 font-bold uppercase tracking-wider">{s.label}</div>
                  <div className="text-3xl font-extrabold mt-1" style={{ color: s.color }}>{s.value}</div>
                </div>
                <div className={`h-12 w-12 rounded-xl ${s.bg} flex items-center justify-center text-2xl`}>{s.icon}</div>
              </div>
            </div>
          ))}
        </div>

        <div className="grid lg:grid-cols-2 gap-6">
          <div className="bg-white rounded-3xl p-6 border-2 border-gray-100 shadow-[0_2px_12px_rgba(0,0,0,0.06)]">
            <h2 className="font-extrabold text-lg text-[#1A1A2E] mb-4">Ranking de cursos</h2>
            <div className="space-y-3">
              {cursosData.map((c, i) => (
                <div key={c.name} className="flex items-center gap-4">
                  <span className={`h-7 w-7 rounded-lg flex items-center justify-center text-xs font-extrabold ${
                    i === 0 ? "bg-[#FFC800] text-[#3C3C3C]" : i === 1 ? "bg-gray-200 text-gray-600" : i === 2 ? "bg-orange-100 text-orange-600" : "bg-gray-100 text-gray-400"
                  }`}>{i + 1}</span>
                  <div className="flex-1">
                    <div className="flex justify-between text-sm font-bold">
                      <span className="text-[#1A1A2E]">{c.name}</span>
                      <span className="text-gray-500">{c.avg}%</span>
                    </div>
                    <div className="h-2.5 bg-gray-200 rounded-full mt-1 overflow-hidden">
                      <div className="h-full rounded-full" style={{
                        width: `${c.avg}%`,
                        backgroundColor: c.avg >= 75 ? "#58CC02" : c.avg >= 60 ? "#FFC800" : "#FF4B4B",
                      }} />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white rounded-3xl p-6 border-2 border-gray-100 shadow-[0_2px_12px_rgba(0,0,0,0.06)]">
            <h2 className="font-extrabold text-lg text-[#1A1A2E] mb-4">Comparativo por materia</h2>
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={habilidadData} layout="vertical" margin={{ top: 0, right: 20, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#f0f0f0" />
                <XAxis type="number" domain={[0, 100]} tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis dataKey="name" type="category" tick={{ fontSize: 12, fontWeight: 700 }} axisLine={false} tickLine={false} width={90} />
                <Tooltip />
                <Bar dataKey="value" radius={[0, 8, 8, 0]} barSize={20}>
                  {habilidadData.map((_, i) => {
                    const colors = ["#58CC02", "#1CB0F6", "#FF4B4B", "#FFC800", "#1CB0F6"];
                    return <rect key={i} fill={colors[i % colors.length]} />;
                  })}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="grid lg:grid-cols-2 gap-6">
          <div className="bg-white rounded-3xl p-6 border-2 border-gray-100 shadow-[0_2px_12px_rgba(0,0,0,0.06)]">
            <h2 className="font-extrabold text-lg text-[#1A1A2E] mb-4">Cobertura por grado</h2>
            <div className="space-y-4">
              {gradosData.slice(0, 6).map((g) => (
                <div key={g.grado}>
                  <div className="flex justify-between text-sm font-bold mb-1.5">
                    <span className="text-[#1A1A2E]">Grado {g.grado}</span>
                    <span className="text-gray-500">{g.materias} materias &middot; {g.cobertura}%</span>
                  </div>
                  <div className="h-3 bg-gray-200 rounded-full overflow-hidden">
                    <div className="h-full rounded-full transition-all" style={{ width: `${g.cobertura}%`, backgroundColor: g.cobertura >= 70 ? "#58CC02" : g.cobertura >= 50 ? "#FFC800" : "#FF4B4B" }} />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-5">
            <div className="bg-gradient-to-br from-[#58CC02] to-[#89E219] rounded-3xl p-6 shadow-[0_4px_0_0_#3F9E00] text-white">
              <TrendingUp className="h-8 w-8 mb-3 opacity-80" />
              <h3 className="font-extrabold text-sm opacity-90 uppercase tracking-wider">Engagement</h3>
              <div className="text-5xl font-extrabold mt-2">+24%</div>
              <p className="text-sm opacity-80 mt-1">vs semana anterior</p>
            </div>
            <div className="bg-gradient-to-br from-[#FFC800] to-[#FFD633] rounded-3xl p-6 shadow-[0_4px_0_0_#D4A300] text-[#3C3C3C]">
              <Award className="h-8 w-8 mb-3 opacity-80" />
              <h3 className="font-extrabold text-sm opacity-90 uppercase tracking-wider">Tiempo promedio</h3>
              <div className="text-5xl font-extrabold mt-2">42 min</div>
              <p className="text-sm opacity-80 mt-1">por estudiante/semana</p>
            </div>
            <div className="bg-gradient-to-br from-[#1CB0F6] to-[#4DC4F9] rounded-3xl p-6 shadow-[0_4px_0_0_#0D8EC4] text-white">
              <BookOpen className="h-8 w-8 mb-3 opacity-80" />
              <h3 className="font-extrabold text-sm opacity-90 uppercase tracking-wider">Cobertura DBA</h3>
              <div className="text-5xl font-extrabold mt-2">68%</div>
              <p className="text-sm opacity-80 mt-1">promedio institucional</p>
            </div>
            <div className="bg-gradient-to-br from-[#FF4B4B] to-[#FF7373] rounded-3xl p-6 shadow-[0_4px_0_0_#CC1F1F] text-white">
              <Users className="h-8 w-8 mb-3 opacity-80" />
              <h3 className="font-extrabold text-sm opacity-90 uppercase tracking-wider">En riesgo</h3>
              <div className="text-5xl font-extrabold mt-2">23</div>
              <p className="text-sm opacity-80 mt-1">estudiantes</p>
            </div>
          </div>
        </div>
      </div>
    </AppShell>
  );
};

export default AdminDashboard;
