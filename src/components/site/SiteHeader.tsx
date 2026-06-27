import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Logo } from "@/components/Logo";

export const SiteHeader = () => {
  return (
    <header className="sticky top-0 z-40 w-full bg-white border-b-2 border-gray-100 shadow-sm">
      <div className="container flex h-16 items-center justify-between">
        <Logo />
        <nav className="hidden md:flex items-center gap-8 text-sm font-bold text-gray-500">
          <a href="#features" className="hover:text-[#58CC02] transition-colors">Habilidades</a>
          <a href="#how" className="hover:text-[#58CC02] transition-colors">Cómo funciona</a>
          <a href="#roles" className="hover:text-[#58CC02] transition-colors">Roles</a>
          <a href="#testimonials" className="hover:text-[#58CC02] transition-colors">Testimonios</a>
        </nav>
        <div className="flex items-center gap-3">
          <Button asChild variant="ghost" size="sm" className="font-bold text-gray-600">
            <Link to="/auth">Ingresar</Link>
          </Button>
          <Button asChild size="sm" className="bg-[#58CC02] hover:bg-[#3F9E00] text-white font-bold shadow-[0_4px_0_0_#3F9E00] active:translate-y-1 active:shadow-none transition-all rounded-xl">
            <Link to="/auth">Empezar gratis</Link>
          </Button>
        </div>
      </div>
    </header>
  );
};
