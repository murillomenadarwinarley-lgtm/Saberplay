const steps = [
  { n: 1, title: "El estudiante practica inglés", desc: "Mini-juegos de reading, listening, writing y speaking según los 8 DBA de grado 9°." },
  { n: 2, title: "La IA analiza el desempeño", desc: "Cada respuesta se mapea al DBA correspondiente (A2.2 → Pre-B1) y a la habilidad comunicativa." },
  { n: 3, title: "El docente recibe la guía", desc: "Plan de refuerzo personalizado por estudiante y por curso de inglés." },
];

export const HowItWorks = () => (
  <section id="dba" className="bg-muted/40 py-20">
    <div className="container">
      <div className="text-center max-w-2xl mx-auto mb-12">
        <h2 className="text-3xl md:text-4xl font-extrabold">Del juego al plan de refuerzo</h2>
        <p className="text-muted-foreground mt-3">
          Conectamos cada partida con los DBA de Inglés grado 9° del Ministerio de Educación.
        </p>
      </div>
      <div className="grid md:grid-cols-3 gap-5">
        {steps.map((s) => (
          <div key={s.n} className="bg-card rounded-3xl p-7 border-2 border-border shadow-chunky relative">
            <div className="absolute -top-5 left-6 h-12 w-12 rounded-2xl bg-gradient-hero text-primary-foreground font-extrabold text-xl flex items-center justify-center shadow-chunky-primary">
              {s.n}
            </div>
            <h3 className="font-extrabold text-lg mt-4">{s.title}</h3>
            <p className="text-sm text-muted-foreground mt-2">{s.desc}</p>
          </div>
        ))}
      </div>
    </div>
  </section>
);
