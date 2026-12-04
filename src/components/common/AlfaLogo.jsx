
import { useLandingContent } from "@/context/LandingContentContext";

export default function AlfaLogo({ className = "h-12" }) {
  const { heroLogo } = useLandingContent();
  const logoSrc = heroLogo?.logoUrl || "/logo.png";

  return (
    <img
      src={logoSrc}
      alt="Alfa Care"
      className={`h-12 w-auto object-contain transition-all duration-300 ${className}`}
    />
  );
}
