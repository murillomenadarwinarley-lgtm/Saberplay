import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Sparkles, Trophy, Zap } from "lucide-react";
import mascot from "@/assets/mascot-jaguar.png";

export const Hero = () => (
  <section className="relative overflow-hidden bg-gradient-to-b from-[#D4F0FD] to-white pb-16 md:pb-24">
    <div className="container pt-12 md:pt-20 grid md:grid-cols-2 gap-10 items-center">
      <div className="animate-fade-in-up">
        <div className="inline-flex items-center gap-2 bg-[#E5F5D6] text-[#3F9E00] border-2 border-[#58CC02] rounded-full px-4 py-1.5 text-xs font-bold mb-5">
          <Sparkles className="h-3.5 w-3.5 text-[#58CC02]" />
          Inglés &middot; Grado 9&deg; &middot; DBA del MEN (A2.2 &rarr; Pre-B1)
        </div>
        <h1 className="text-4xl md:text-6xl font-extrabold leading-[1.05] tracking-tight text-[#1A1A2E]">
          Aprende ingl&eacute;s <span className="text-[#58CC02]">jugando</span>,<br />
          y domina los <span className="text-[#1CB0F6]">DBA</span>.
        </h1>
        <p className="mt-5 text-lg text-gray-500 max-w-lg leading-relaxed">
          SaberPlay convierte cada DBA de Ingl&eacute;s de grado 9&deg; en un mini-juego divertido.
          Practica reading, listening, writing y speaking con tu mascota <strong>Saberito</strong> el jaguar.
        </p>
        <div className="mt-7 flex flex-wrap gap-3">
          <Button asChild size="xl" className="bg-[#58CC02] hover:bg-[#3F9E00] text-white font-extrabold text-lg px-8 py-6 shadow-[0_6px_0_0_#3F9E00] active:translate-y-1.5 active:shadow-none transition-all rounded-2xl">
            <Link to="/auth"><Trophy className="h-6 w-6" /> Comenzar ahora</Link>
          </Button>
          <Button asChild size="xl" variant="outline" className="border-2 border-gray-200 text-gray-700 font-bold px-8 py-6 rounded-2xl hover:border-[#58CC02] hover:text-[#58CC02] hover:bg-[#E5F5D6]">
            <a href="#features">Conocer m&aacute;s</a>
          </Button>
        </div>
        <div className="mt-8 flex items-center gap-6 text-sm text-gray-400">
          <div><span className="font-extrabold text-[#1A1A2E] text-xl">8</span> DBA oficiales</div>
          <div className="h-8 w-px bg-gray-200" />
          <div><span className="font-extrabold text-[#1A1A2E] text-xl">9&deg;</span> Noveno grado</div>
          <div className="h-8 w-px bg-gray-200" />
          <div><span className="font-extrabold text-[#1A1A2E] text-xl">A2.2</span> Pre-B1</div>
        </div>
      </div>
      <div className="relative flex justify-center">
        <div className="absolute inset-0 bg-[#58CC02] opacity-10 blur-3xl rounded-full" />
        <div className="relative animate-float">
          <img
            src={mascot}
            alt="Saberito el jaguar, mascota de SaberPlay"
            width={520}
            height={520}
            className="w-72 md:w-96 drop-shadow-2xl"
          />
          <div className="absolute -top-2 -right-2 md:top-4 md:right-0 bg-white rounded-2xl shadow-[0_2px_12px_rgba(0,0,0,0.08)] border-2 border-gray-100 px-4 py-2 animate-bounce-in">
            <div className="text-xs text-gray-400">Nivel</div>
            <div className="text-2xl font-extrabold text-[#58CC02]">12 <Trophy className="inline h-5 w-5 text-[#FFC800]" /></div>
          </div>
          <div className="absolute -bottom-2 -left-4 md:bottom-8 md:-left-8 bg-white rounded-2xl shadow-[0_2px_12px_rgba(0,0,0,0.08)] border-2 border-gray-100 px-4 py-2 animate-bounce-in" style={{ animationDelay: "0.2s" }}>
            <div className="text-xs text-gray-400">Racha</div>
            <div className="text-2xl font-extrabold text-[#FF4B4B]"><Zap className="inline h-5 w-5 text-[#FFC800]" /> 7 d&iacute;as</div>
          </div>
        </div>
      </div>
    </div>
  </section>
);
