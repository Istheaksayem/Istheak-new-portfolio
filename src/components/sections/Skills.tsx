"use client";

import { motion } from "motion/react";
import {
  Atom,
  Server,
  Database,
  GitBranch,
  Wind,
  Braces,
  FileCode,
  Code2,
  Paintbrush,
  Cpu,
  Terminal,
  Layers,
  MonitorSmartphone,
  Wrench,
  type LucideIcon,
} from "lucide-react";
import { skillCategories, techStack } from "@/data/skills";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { SectionBackground } from "@/components/ui/SectionBackground";

const ICON_MAP: Record<string, LucideIcon> = {
  HTML: Code2,
  CSS: Paintbrush,
  "Tailwind CSS": Wind,
  JavaScript: Braces,
  TypeScript: FileCode,
  "Next.js": Cpu,
  "React.js": Atom,
  "Node.js": Server,
  "Express.js": Server,
  MongoDB: Database,
  "Git / GitHub": GitBranch,
};

const CATEGORY_ICONS: Record<string, LucideIcon> = {
  Frontend: MonitorSmartphone,
  Backend: Server,
  Database: Database,
  "Tools & Workflow": Wrench,
};

const EASE = [0.16, 1, 0.3, 1] as const;

function MarqueeRow({ items, reverse = false }: { items: string[]; reverse?: boolean }) {
  const doubled = [...items, ...items];
  return (
    <div className="group relative flex overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_12%,black_88%,transparent)]">
      <div
        className={`flex shrink-0 gap-3 pr-3 animate-marquee group-hover:[animation-play-state:paused] ${
          reverse ? "[animation-direction:reverse]" : ""
        }`}
      >
        {doubled.map((tech, i) => {
          const Icon = ICON_MAP[tech] ?? Terminal;
          return (
            <div
              key={`${tech}-${i}`}
              data-cursor="link"
              className="flex items-center gap-2.5 rounded-full border border-white/[0.07] bg-white/[0.025] px-5 py-2.5 text-sm font-medium text-white/80 transition-all duration-300 hover:-translate-y-0.5 hover:border-primary/40 hover:text-primary hover:shadow-glow"
            >
              <Icon className="h-4 w-4 text-primary" />
              {tech}
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function Skills() {
  const mid = Math.ceil(techStack.length / 2);

  return (
    <section id="skills" className="relative overflow-hidden section-padding">
      <SectionBackground variant="skills" />
      <div className="container-fluid mx-auto max-w-6xl">
        <SectionHeading
          icon={Layers}
          label="Tech Stack"
          title="Tools & Technologies I"
          highlight="Master"
          description="A modern toolkit spanning frontend, backend and databases, used daily to ship production-ready software."
        />

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {skillCategories.map((cat, ci) => {
            const Icon = CATEGORY_ICONS[cat.title] ?? Layers;
            return (
              <motion.div
                key={cat.title}
                initial={{ opacity: 0, y: 40, rotateX: 12 }}
                whileInView={{ opacity: 1, y: 0, rotateX: 0 }}
                viewport={{ once: true, margin: "-60px" }}
                transition={{ duration: 0.9, delay: ci * 0.1, ease: EASE }}
                style={{ transformPerspective: 800 }}
                className="card-dark group p-6"
              >
                <div className="mb-5 flex items-center gap-3">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-primary/20 bg-primary/10 text-primary transition-transform duration-500 group-hover:rotate-[-8deg] group-hover:scale-110">
                    <Icon className="h-[18px] w-[18px]" />
                  </span>
                  <h3 className="font-display text-lg font-bold text-white">{cat.title}</h3>
                </div>
                <ul className="space-y-3.5">
                  {cat.skills.map((s, si) => (
                    <li key={s.name}>
                      <div className="mb-1.5 flex justify-between text-[13px]">
                        <span className="text-white/80">{s.name}</span>
                        <span className="font-mono text-[11px] text-muted-foreground">{s.level}%</span>
                      </div>
                      <div className="h-1 overflow-hidden rounded-full bg-white/[0.06]">
                        <motion.div
                          initial={{ width: 0 }}
                          whileInView={{ width: `${s.level}%` }}
                          viewport={{ once: true }}
                          transition={{ duration: 1.2, delay: 0.2 + si * 0.06, ease: EASE }}
                          className="h-full rounded-full bg-gradient-to-r from-secondary to-primary shadow-[0_0_10px_rgba(34,211,238,0.5)]"
                        />
                      </div>
                    </li>
                  ))}
                </ul>
              </motion.div>
            );
          })}
        </div>

        <div className="mt-12 space-y-3">
          <MarqueeRow items={techStack.slice(0, mid)} />
          <MarqueeRow items={techStack.slice(mid)} reverse />
        </div>
      </div>
    </section>
  );
}
