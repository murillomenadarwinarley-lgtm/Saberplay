import { Calculator, FlaskConical, BookOpen, Globe } from "lucide-react";

const skills = [
  {
    icon: Calculator,
    color: "text-[#1CB0F6]",
    bg: "bg-[#D4F0FD]",
    border: "border-[#1CB0F6]",
    title: "Matemáticas",
    desc: "Números, geometría y razonamiento lógico con juegos alineados a los DBA.",
    hue: "sky",
  },
  {
    icon: FlaskConical,
    color: "text-[#58CC02]",
    bg: "bg-[#E5F5D6]",
    border: "border-[#58CC02]",
    title: "Ciencias",
    desc: "Naturaleza, cuerpo humano y universo a través de experimentos virtuales y retos.",
    hue: "green",
  },
  {
    icon: BookOpen,
    color: "text-[#FF4B4B]",
    bg: "bg-[#FFD6D6]",
    border: "border-[#FF4B4B]",
    title: "Español",
    desc: "Lectura, escritura, gramática y comprensión de textos con desafíos interactivos.",
    hue: "red",
  },
  {
    icon: Globe,
    color: "text-[#FFC800]",
    bg: "bg-[#FFF4CC]",
    border: "border-[#FFC800]",
    title: "Sociales",
    desc: "Historia, geografía y cultura ciudadana a través de aventuras gamificadas.",
    hue: "yellow",
  },
];

export const Features = () => (
  <section id="features" className="container py-20">
    <div className="text-center max-w-2xl mx-auto mb-12">
      <h2 className="text-3xl md:text-4xl font-extrabold text-[#1A1A2E]">
        Aprende con juegos únicos
      </h2>
      <p className="text-gray-500 mt-3 text-lg">
        Cada mini-juego trabaja un DBA de una materia diferente con un formato único y divertido.
      </p>
    </div>
    <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
      {skills.map((s) => (
        <div
          key={s.title}
          className="bg-white rounded-3xl p-7 border-2 border-gray-100 shadow-[0_2px_12px_rgba(0,0,0,0.06)] hover:-translate-y-2 hover:shadow-[0_8px_25px_rgba(0,0,0,0.1)] transition-all duration-300"
        >
          <div className={`h-16 w-16 rounded-2xl ${s.bg} ${s.color} flex items-center justify-center mb-5`}>
            <s.icon className="h-8 w-8" />
          </div>
          <h3 className="font-extrabold text-xl text-[#1A1A2E]">{s.title}</h3>
          <p className="text-sm text-gray-500 mt-2 leading-relaxed" dangerouslySetInnerHTML={{ __html: s.desc }} />
        </div>
      ))}
    </div>
  </section>
);
