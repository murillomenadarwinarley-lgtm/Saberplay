import { Logo } from "@/components/Logo";

export const SiteFooter = () => (
  <footer className="bg-[#1A1A2E] text-white mt-20">
    <div className="container py-12 grid gap-8 md:grid-cols-4">
      <div className="md:col-span-2">
        <Logo />
        <p className="text-sm text-gray-400 mt-3 max-w-md leading-relaxed">
          SaberPlay es una plataforma educativa gamificada alineada con los Derechos Básicos de Aprendizaje (DBA) del Ministerio de Educación de Colombia para todas las materias y grados.
        </p>
      </div>
      <div className="text-sm">
        <h4 className="font-extrabold text-[#58CC02] mb-3 uppercase tracking-wider">Plataforma</h4>
        <ul className="space-y-2 text-gray-400">
          <li className="hover:text-white cursor-pointer">Para Estudiantes</li>
          <li className="hover:text-white cursor-pointer">Para Docentes</li>
          <li className="hover:text-white cursor-pointer">Para Instituciones</li>
          <li className="hover:text-white cursor-pointer">Precios</li>
        </ul>
      </div>
      <div className="text-sm">
        <h4 className="font-extrabold text-[#FFC800] mb-3 uppercase tracking-wider">Contacto</h4>
        <ul className="space-y-2 text-gray-400">
          <li>Bogotá D.C., Colombia</li>
          <li>hola@saberplay.co</li>
          <li>L-V: 7am - 5pm</li>
        </ul>
      </div>
    </div>
    <div className="border-t border-gray-800 py-5 text-center text-xs text-gray-500">
      © {new Date().getFullYear()} SaberPlay — Hecho con dedicación para la educación colombiana
    </div>
  </footer>
);
