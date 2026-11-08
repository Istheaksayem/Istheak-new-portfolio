"use client";

import { motion } from "motion/react";
import { CalendarClock, Code2, Layers, Award, type LucideIcon } from "lucide-react";
import { profile } from "@/data/profile";
import { AnimatedCounter } from "@/components/ui/AnimatedCounter";

const ICONS: LucideIcon[] = [CalendarClock, Code2, Layers, Award];

export function Stats() {
  return (
    <section aria-label="Highlights" className="relative z-10 border-b border-white/[0.05] bg-background pt-6 pb-16 sm:pb-20">
      <div className="container-fluid mx-auto max-w-6xl">
        <div className="grid grid-cols-1 gap-4 xs:grid-cols-2 lg:grid-cols-4 lg:gap-5">
          {profile.stats.map((stat, i) => {
            const Icon = ICONS[i % ICONS.length];
            return (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, y: 40, filter: "blur(8px)" }}
                whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                viewport={{ once: true, margin: "-60px" }}
                transition={{ duration: 0.8, delay: i * 0.1, ease: [0.16, 1, 0.3, 1] }}
                whileHover={{ y: -6 }}
                className="card-dark group overflow-hidden p-6"
              >
                {/* hover sheen */}
                <span className="pointer-events-none absolute -top-24 -right-24 h-48 w-48 rounded-full bg-primary/10 opacity-0 blur-3xl transition-opacity duration-500 group-hover:opacity-100" />
                <span className="relative mb-5 flex h-10 w-10 items-center justify-center rounded-xl border border-primary/20 bg-primary/10 text-primary transition-transform duration-500 group-hover:rotate-[-8deg] group-hover:scale-110">
                  <Icon className="h-[18px] w-[18px]" />
                </span>
                <p className="relative font-display text-[2rem] font-extrabold leading-none tracking-tight text-white">
                  <AnimatedCounter to={stat.value} suffix={stat.suffix} duration={2} />
                </p>
                <p className="relative mt-2 text-sm font-bold text-white/90">{stat.label}</p>
                <p className="relative mt-2 text-[13px] leading-relaxed text-muted-foreground">
                  {stat.description}
                </p>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
