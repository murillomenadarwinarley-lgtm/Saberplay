import { cn } from "@/lib/utils";
import { GraduationCap, Users, Heart, Building2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";

const roles = [
  { icon: GraduationCap, title: "Estudiantes de 9°", desc: "Practican inglés jugando, ganan rachas y suben de nivel A2.2 → B1.", color: "primary" },
  { icon: Users, title: "Docentes de Inglés", desc: "Reciben guías de refuerzo por alumno y reportes por curso de 9°.", color: "accent" },
  { icon: Heart, title: "Acudientes", desc: "Siguen el progreso real de su hijo en inglés, sin tecnicismos.", color: "secondary" },
  { icon: Building2, title: "Instituciones", desc: "Métricas de cobertura de los 8 DBA de Inglés grado 9°.", color: "info" },
];

export const Roles = () => (
  <section id="roles" className="container py-20">
    <div className="text-center max-w-2xl mx-auto mb-12">
      <h2 className="text-3xl md:text-4xl font-extrabold">Pensado para toda la comunidad educativa</h2>
    </div>
    <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
      {roles.map((r) => (
        <div key={r.title} className="bg-gradient-card rounded-3xl p-6 border-2 border-border shadow-chunky text-center">
          <div className={cn(
            "h-14 w-14 rounded-2xl mx-auto flex items-center justify-center mb-4",
            r.color === "primary" && "bg-primary/15 text-primary",
            r.color === "accent" && "bg-accent/15 text-accent",
            r.color === "secondary" && "bg-secondary/15 text-secondary",
            r.color === "info" && "bg-info/15 text-info",
          )}>
            <r.icon className="h-7 w-7" />
          </div>
          <h3 className="font-extrabold text-lg">{r.title}</h3>
          <p className="text-sm text-muted-foreground mt-2">{r.desc}</p>
        </div>
      ))}
    </div>
    <div className="text-center mt-12">
      <Button asChild size="xl" variant="hero">
        <Link to="/auth">Crear mi cuenta</Link>
      </Button>
    </div>
  </section>
);
