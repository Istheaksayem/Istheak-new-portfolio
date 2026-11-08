"use client";

import { motion } from "motion/react";
import { education } from "@/data/education";
import { AnimatedSection } from "@/components/ui/AnimatedSection";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { SectionBackground } from "@/components/ui/SectionBackground";
import { GraduationCap, Calendar, MapPin } from "lucide-react";

export function Education() {
  return (
    <AnimatedSection
      id="education"
      className="relative overflow-hidden section-padding px-4 sm:px-6"
    >
      <SectionBackground variant="education" />
      <div className="mx-auto max-w-4xl">
        <SectionHeading
          icon={GraduationCap}
          label="Education"
          title="Where It All"
          highlight="Started"
          description="The academic foundation that shaped my analytical mindset alongside my coding journey."
        />

        <div className="relative">
          <div className="absolute left-4 top-2 bottom-2 w-px bg-gradient-to-b from-primary/60 via-white/[0.07] to-transparent md:left-1/2" />

          <div className="space-y-10">
            {education.map((item, i) => (
              <motion.div
                key={item.institution}
                initial={{ opacity: 0, x: i % 2 === 0 ? -60 : 60, filter: "blur(6px)" }}
                whileInView={{ opacity: 1, x: 0, filter: "blur(0px)" }}
                viewport={{ once: true }}
                transition={{ duration: 0.9, delay: i * 0.1, ease: [0.16, 1, 0.3, 1] }}
                className={`relative pl-12 md:w-1/2 md:pl-0 ${
                  i % 2 === 0
                    ? "md:pr-12 md:text-right"
                    : "md:ml-auto md:pl-12"
                }`}
              >
                <span
                  className={`absolute top-7 left-4 z-10 flex h-3 w-3 -translate-x-1/2 items-center justify-center rounded-full bg-primary ring-4 ring-background animate-glow-pulse md:left-auto ${
                    i % 2 === 0 ? "md:-right-1.5" : "md:-left-1.5"
                  }`}
                >
                  <span className="h-1.5 w-1.5 rounded-full bg-primary-foreground" />
                </span>

                <div className="card-dark group p-6 text-left">
                  <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
                    <Calendar className="h-3.5 w-3.5" />
                    {item.period}
                  </span>
                  <h3 className="mt-2 font-display text-lg font-bold text-white transition-colors duration-300 group-hover:text-primary">{item.degree}</h3>
                  <p className="mt-1 text-sm font-semibold text-primary">
                    {item.institution}
                  </p>
                  <p className="mt-1 inline-flex items-center gap-1 text-xs text-muted-foreground"><MapPin className="h-3 w-3" />{item.location}</p>
                  <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                    {item.description}
                  </p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </AnimatedSection>
  );
}
