import { Quote } from "lucide-react";

const testimonials = [
  {
    quote: "SaberPlay transform&oacute; la forma en que mis estudiantes se relacionan con el ingl&eacute;s. Ahora compiten por quien tiene la racha m&aacute;s larga.",
    name: "Mar&iacute;a Fernanda L&oacute;pez",
    role: "Docente de Ingl&eacute;s, I.E. San Jos&eacute; de Caldas",
    color: "text-[#58CC02]",
    bg: "bg-[#E5F5D6]",
  },
  {
    quote: "Mi hija pas&oacute; de decir que el ingl&eacute;s era aburrido a pedirme m&aacute;s tiempo para jugar en SaberPlay. Los reportes semanales me ayudan a seguir su progreso.",
    name: "Andr&eacute;s Pati&ntilde;o",
    role: "Acudiente, Colegio San Bernardo",
    color: "text-[#1CB0F6]",
    bg: "bg-[#D4F0FD]",
  },
  {
    quote: "Como coordinador, tener m&eacute;tricas claras de cobertura DBA por curso nos ha permitido tomar decisiones pedag&oacute;gicas informadas.",
    name: "Luis Fernando Ram&iacute;rez",
    role: "Coordinador Acad&eacute;mico, Colegio Los &Aacute;ngeles",
    color: "text-[#FFC800]",
    bg: "bg-[#FFF4CC]",
  },
];

export const Testimonials = () => (
  <section id="testimonials" className="bg-gray-50 py-20">
    <div className="container">
      <div className="text-center max-w-2xl mx-auto mb-12">
        <h2 className="text-3xl md:text-4xl font-extrabold text-[#1A1A2E]">
          Lo que dicen las instituciones
        </h2>
        <p className="text-gray-500 mt-3 text-lg">
          Colegios en toda Colombia ya est&aacute;n usando SaberPlay.
        </p>
      </div>
      <div className="grid md:grid-cols-3 gap-6 max-w-6xl mx-auto">
        {testimonials.map((t) => (
          <div
            key={t.name}
            className="bg-white rounded-3xl p-7 border-2 border-gray-100 shadow-[0_2px_12px_rgba(0,0,0,0.06)] hover:-translate-y-1 transition-all duration-300"
          >
            <Quote className={`h-8 w-8 ${t.color} mb-3`} />
            <p className="text-gray-600 text-sm leading-relaxed" dangerouslySetInnerHTML={{ __html: `&ldquo;${t.quote}&rdquo;` }} />
            <div className="mt-5 pt-4 border-t border-gray-100">
              <div className="font-extrabold text-sm text-[#1A1A2E]">{t.name}</div>
              <div className="text-xs text-gray-400 mt-0.5">{t.role}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  </section>
);
