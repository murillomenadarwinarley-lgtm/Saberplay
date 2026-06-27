import { cn } from "@/lib/utils";
import { Headphones, BookOpen, MessageSquare, PenLine } from "lucide-react";

const features = [
  {
    icon: Headphones,
    color: "primary",
    title: "Listening (Escucha)",
    desc: "Audios cortos y diálogos cotidianos para entender ideas principales y detalles específicos. DBA 1, 6.",
  },
  {
    icon: BookOpen,
    color: "accent",
    title: "Reading (Lectura)",
    desc: "Textos descriptivos y narrativos breves sobre temas familiares y de interés juvenil. DBA 1, 3.",
  },
  {
    icon: MessageSquare,
    color: "secondary",
    title: "Speaking (Habla)",
    desc: "Práctica de conversaciones simples, opiniones y descripciones de acciones cotidianas. DBA 2, 5, 7, 8.",
  },
  {
    icon: PenLine,
    color: "info",
    title: "Writing (Escritura)",
    desc: "Producción de textos cortos sobre experiencias, intereses y temas conocidos del entorno. DBA 4.",
  },
];

export const Features = () => (
  <section id="features" className="container py-20">
    <div className="text-center max-w-2xl mx-auto mb-12">
      <h2 className="text-3xl md:text-4xl font-extrabold">Las 4 habilidades, un solo lugar</h2>
      <p className="text-muted-foreground mt-3">
        Cada mini-juego trabaja un DBA de Inglés grado 9° y una habilidad comunicativa concreta.
      </p>
    </div>
    <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
      {features.map((f) => (
        <div
          key={f.title}
          className="bg-card rounded-3xl p-6 border-2 border-border shadow-chunky hover:-translate-y-1 transition-bounce"
        >
          <div className={cn(
            "h-12 w-12 rounded-2xl flex items-center justify-center mb-4",
            f.color === "primary" && "bg-primary/15 text-primary",
            f.color === "accent" && "bg-accent/15 text-accent",
            f.color === "secondary" && "bg-secondary/15 text-secondary",
            f.color === "info" && "bg-info/15 text-info",
          )}>
            <f.icon className="h-6 w-6" />
          </div>
          <h3 className="font-extrabold text-lg mb-1">{f.title}</h3>
          <p className="text-sm text-muted-foreground leading-relaxed">{f.desc}</p>
        </div>
      ))}
    </div>
  </section>
);
