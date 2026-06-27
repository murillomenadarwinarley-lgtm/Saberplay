import { Link } from "react-router-dom";
import mascot from "@/assets/mascot-jaguar.png";

interface LogoProps {
  size?: "sm" | "md" | "lg";
  withText?: boolean;
}

export const Logo = ({ size = "md", withText = true }: LogoProps) => {
  const dims = size === "sm" ? "h-8 w-8" : size === "lg" ? "h-14 w-14" : "h-10 w-10";
  const text = size === "sm" ? "text-lg" : size === "lg" ? "text-3xl" : "text-2xl";
  return (
    <Link to="/" className="flex items-center gap-2 group">
      <img
        src={mascot}
        alt="Saberito, mascota de SaberPlay"
        width={64}
        height={64}
        className={`${dims} object-contain group-hover:animate-wiggle`}
      />
      {withText && (
        <span className={`${text} font-extrabold tracking-tight text-foreground`}>
          Saber<span className="text-primary">Play</span>
        </span>
      )}
    </Link>
  );
};
