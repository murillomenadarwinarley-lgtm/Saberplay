import { GraduationCap, Users, Heart, Building2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";

const roles = [
  {
    icon: GraduationCap,
    color: "text-[#58CC02]",
    bg: "bg-[#E5F5D6]",
    title: "Estudiantes",
    desc: "Practican ingl&eacute;s jugando, ganan rachas, suben de nivel y dominan los DBA.",
  },
  {
    icon: Users,
    color: "text-[#1CB0F6]",
    bg: "bg-[#D4F0FD]",
    title: "Docentes",
    desc: "Reciben gu&iacute;as de refuerzo personalizadas por alumno y reportes detallados del curso.",
  },
  {
    icon: Heart,
    color: "text-[#FF4B4B]",
    bg: "bg-[#FFD6D6]",
    title: "Acudientes",
    desc: "Siguen el progreso real de su hijo en ingl&eacute;s sin tecnicismos, con reportes semanales.",
  },
  {
    icon: Building2,
    color: "text-[#FFC800]",
    bg: "bg-[#FFF4CC]",
    title: "Coordinadores",
    desc: "Visualizan m&eacute;tricas institucionales de cobertura DBA por grado y sede.",
  },
];

export const Roles = () => (
  <section id="roles" className="container py-20">
    <div className="text-center max-w-2xl mx-auto mb-12">
      <h2 className="text-3xl md:text-4xl font-extrabold text-[#1A1A2E]">
        Para toda la comunidad educativa
      </h2>
      <p className="text-gray-500 mt-3 text-lg">
        SaberPlay conecta a estudiantes, docentes, acudientes y coordinadores en un solo ecosistema.
      </p>
    </div>
    <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6 max-w-6xl mx-auto">
      {roles.map((r) => (
        <div
          key={r.title}
          className="bg-white rounded-3xl p-7 border-2 border-gray-100 shadow-[0_2px_12px_rgba(0,0,0,0.06)] hover:-translate-y-2 hover:shadow-[0_8px_25px_rgba(0,0,0,0.1)] transition-all duration-300 text-center"
        >
          <div className={`h-16 w-16 rounded-2xl ${r.bg} ${r.color} mx-auto flex items-center justify-center mb-5`}>
            <r.icon className="h-8 w-8" />
          </div>
          <h3 className="font-extrabold text-xl text-[#1A1A2E]">{r.title}</h3>
          <p className="text-sm text-gray-500 mt-3 leading-relaxed" dangerouslySetInnerHTML={{ __html: r.desc }} />
        </div>
      ))}
    </div>
    <div className="text-center mt-12">
      <Button asChild size="xl" className="bg-[#58CC02] hover:bg-[#3F9E00] text-white font-extrabold text-lg px-10 py-6 shadow-[0_6px_0_0_#3F9E00] active:translate-y-1.5 active:shadow-none transition-all rounded-2xl">
        <Link to="/auth">Crear mi cuenta gratis</Link>
      </Button>
    </div>
  </section>
);
