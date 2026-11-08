type Variant =
  | "hero"
  | "stats"
  | "about"
  | "skills"
  | "projects"
  | "experience"
  | "education"
  | "services"
  | "why"
  | "contact";

interface SectionBackgroundProps {
  variant?: Variant;
  className?: string;
}

/** Where the faint teal glow sits for each section (keeps rhythm without noise). */
const GLOW: Record<Variant, string> = {
  hero: "radial-gradient(55% 50% at 50% 0%, rgba(34,211,238,0.08), transparent 70%)",
  stats: "radial-gradient(50% 60% at 50% 0%, rgba(34,211,238,0.05), transparent 70%)",
  about: "radial-gradient(45% 55% at 15% 30%, rgba(34,211,238,0.07), transparent 70%)",
  skills: "radial-gradient(50% 60% at 50% 50%, rgba(45,212,191,0.06), transparent 70%)",
  projects: "radial-gradient(45% 50% at 85% 10%, rgba(34,211,238,0.07), transparent 70%)",
  experience: "radial-gradient(50% 60% at 50% 0%, rgba(34,211,238,0.07), transparent 70%)",
  education: "radial-gradient(45% 50% at 20% 20%, rgba(45,212,191,0.06), transparent 70%)",
  services: "radial-gradient(45% 55% at 90% 40%, rgba(34,211,238,0.07), transparent 70%)",
  why: "radial-gradient(45% 50% at 10% 80%, rgba(45,212,191,0.06), transparent 70%)",
  contact:
    "radial-gradient(45% 55% at 15% 20%, rgba(34,211,238,0.08), transparent 70%), radial-gradient(45% 55% at 85% 90%, rgba(59,130,246,0.07), transparent 70%)",
};

export function SectionBackground({
  variant = "about",
  className = "",
}: SectionBackgroundProps) {
  return (
    <div
      aria-hidden
      className={`pointer-events-none absolute inset-0 -z-10 overflow-hidden ${className}`}
    >
      <div className="absolute inset-0" style={{ background: GLOW[variant] }} />
      <div className="absolute inset-0 aurora-grid opacity-40 [mask-image:radial-gradient(ellipse_at_center,black,transparent_70%)]" />
    </div>
  );
}
