import { Gamepad2, Brain, FileText } from "lucide-react";

const steps = [
  {
    icon: Gamepad2,
    color: "text-[#58CC02]",
    bg: "bg-[#E5F5D6]",
    title: "El estudiante juega",
    desc: "Mini-juegos divertidos de reading, listening, writing y speaking alineados con los 8 DBA de Ingl&eacute;s grado 9&deg;.",
  },
  {
    icon: Brain,
    color: "text-[#1CB0F6]",
    bg: "bg-[#D4F0FD]",
    title: "La IA analiza",
    desc: "Cada respuesta se analiza y se mapea al DBA correspondiente para identificar fortalezas y debilidades.",
  },
  {
    icon: FileText,
    color: "text-[#FF4B4B]",
    bg: "bg-[#FFD6D6]",
    title: "El docente recibe la gu&iacute;a",
    desc: "Plan de refuerzo personalizado por estudiante y por curso para intervenir de manera efectiva.",
  },
];

export const HowItWorks = () => (
  <section id="how" className="bg-gray-50 py-20">
    <div className="container">
      <div className="text-center max-w-2xl mx-auto mb-12">
        <h2 className="text-3xl md:text-4xl font-extrabold text-[#1A1A2E]">
          Del juego al plan de refuerzo
        </h2>
        <p className="text-gray-500 mt-3 text-lg">
          Conectamos cada partida con los DBA de Ingl&eacute;s del Ministerio de Educaci&oacute;n.
        </p>
      </div>
      <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
        {steps.map((s, i) => (
          <div key={s.title} className="relative">
            <div className="bg-white rounded-3xl p-8 border-2 border-gray-100 shadow-[0_2px_12px_rgba(0,0,0,0.06)] text-center">
              <div className={`h-20 w-20 rounded-2xl ${s.bg} ${s.color} mx-auto flex items-center justify-center mb-5`}>
                <s.icon className="h-10 w-10" />
              </div>
              <div className="absolute -top-4 left-1/2 -translate-x-1/2 h-8 w-8 rounded-full bg-[#58CC02] text-white font-extrabold text-sm flex items-center justify-center shadow-[0_3px_0_0_#3F9E00]">
                {i + 1}
              </div>
              <h3 className="font-extrabold text-xl text-[#1A1A2E]">{s.title}</h3>
              <p className="text-sm text-gray-500 mt-3 leading-relaxed" dangerouslySetInnerHTML={{ __html: s.desc }} />
            </div>
            {i < steps.length - 1 && (
              <div className="hidden md:block absolute top-1/2 -right-6 text-3xl text-gray-300">&#8594;</div>
            )}
          </div>
        ))}
      </div>
    </div>
  </section>
);
