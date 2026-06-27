import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Sparkles, Trophy } from "lucide-react";
import mascot from "@/assets/mascot-jaguar.png";

export const Hero = () => (
  <section className="relative overflow-hidden bg-gradient-sky">
    <div className="container py-16 md:py-24 grid md:grid-cols-2 gap-10 items-center">
      <div className="animate-fade-in-up">
        <div className="inline-flex items-center gap-2 bg-secondary/30 text-secondary-foreground border-2 border-secondary rounded-full px-4 py-1.5 text-xs font-bold mb-5">
          <Sparkles className="h-3.5 w-3.5" />
          Inglés · Grado 9° · DBA del MEN (A2.2 → Pre-B1)
        </div>
        <h1 className="text-4xl md:text-6xl font-extrabold leading-[1.05] tracking-tight">
          Learning is <span className="text-primary">playing</span>,<br />
          teaching is <span className="text-accent">guiding</span>.
        </h1>
        <p className="mt-5 text-lg text-muted-foreground max-w-lg">
          SaberPlay convierte cada DBA de Inglés de grado 9° en un mini-juego. Tus estudiantes
          practican reading, listening, writing y speaking, y tú recibes guías de refuerzo
          personalizadas.
        </p>
        <div className="mt-7 flex flex-wrap gap-3">
          <Button asChild size="xl" variant="hero">
            <Link to="/auth"><Trophy className="h-5 w-5" /> Comenzar gratis</Link>
          </Button>
          <Button asChild size="xl" variant="outline">
            <a href="#features">Ver cómo funciona</a>
          </Button>
        </div>
        <div className="mt-8 flex items-center gap-6 text-sm text-muted-foreground">
          <div><span className="font-extrabold text-foreground text-xl">8</span> DBA oficiales</div>
          <div className="h-8 w-px bg-border" />
          <div><span className="font-extrabold text-foreground text-xl">9°</span> Noveno grado</div>
          <div className="h-8 w-px bg-border" />
          <div><span className="font-extrabold text-foreground text-xl">A2.2</span> Pre-B1</div>
        </div>
      </div>

      <div className="relative flex justify-center">
        <div className="absolute inset-0 bg-gradient-hero opacity-20 blur-3xl rounded-full" />
        <div className="relative animate-float">
          <img
            src={mascot}
            alt="Saberito el jaguar, mascota de SaberPlay"
            width={520}
            height={520}
            className="w-72 md:w-96 drop-shadow-2xl"
          />
          <div className="absolute -top-2 -right-2 md:top-4 md:right-0 bg-card rounded-2xl shadow-soft border-2 border-border px-4 py-2 animate-pop-in">
            <div className="text-xs text-muted-foreground">Nivel</div>
            <div className="text-2xl font-extrabold text-primary">12 ⭐</div>
          </div>
          <div className="absolute -bottom-2 -left-4 md:bottom-8 md:-left-8 bg-card rounded-2xl shadow-soft border-2 border-border px-4 py-2 animate-pop-in" style={{ animationDelay: "0.2s" }}>
            <div className="text-xs text-muted-foreground">Racha</div>
            <div className="text-2xl font-extrabold text-accent">🔥 7 días</div>
          </div>
        </div>
      </div>
    </div>
  </section>
);
