import { Logo } from "@/components/Logo";

export const SiteFooter = () => (
  <footer className="border-t border-border bg-muted/30 mt-20">
    <div className="container py-10 grid gap-6 md:grid-cols-3">
      <div>
        <Logo />
        <p className="text-sm text-muted-foreground mt-3 max-w-xs">
          Aprendizaje gamificado alineado con los Derechos Básicos de Aprendizaje del MEN.
        </p>
      </div>
      <div className="text-sm">
        <h4 className="font-bold mb-2">Producto</h4>
        <ul className="space-y-1 text-muted-foreground">
          <li>Estudiantes</li>
          <li>Docentes</li>
          <li>Instituciones</li>
        </ul>
      </div>
      <div className="text-sm">
        <h4 className="font-bold mb-2">Contacto</h4>
        <p className="text-muted-foreground">Bogotá · Colombia</p>
        <p className="text-muted-foreground">hola@saberplay.co</p>
      </div>
    </div>
    <div className="border-t border-border py-4 text-center text-xs text-muted-foreground">
      © {new Date().getFullYear()} SaberPlay · Hecho con 💚 para la educación colombiana
    </div>
  </footer>
);
