import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Logo } from "@/components/Logo";

export const SiteHeader = () => {
  return (
    <header className="sticky top-0 z-40 w-full bg-background/80 backdrop-blur-md border-b border-border">
      <div className="container flex h-16 items-center justify-between">
        <Logo />
        <nav className="hidden md:flex items-center gap-6 text-sm font-semibold text-muted-foreground">
          <a href="#features" className="hover:text-foreground transition-smooth">Cómo funciona</a>
          <a href="#dba" className="hover:text-foreground transition-smooth">Alineación DBA</a>
          <a href="#roles" className="hover:text-foreground transition-smooth">Para quién es</a>
        </nav>
        <div className="flex items-center gap-2">
          <Button asChild variant="ghost" size="sm">
            <Link to="/auth">Ingresar</Link>
          </Button>
          <Button asChild size="sm">
            <Link to="/auth">Empezar</Link>
          </Button>
        </div>
      </div>
    </header>
  );
};
