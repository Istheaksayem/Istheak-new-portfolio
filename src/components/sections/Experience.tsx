"use client";

import { useRef } from "react";
import { motion } from "motion/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { Briefcase, Calendar, CheckCircle2, MapPin } from "lucide-react";
import { experiences } from "@/data/experience";
import { SectionHeading } from "@/components/ui/SectionHeading";

gsap.registerPlugin(ScrollTrigger);

export function Experience() {
  const rootRef = useRef<HTMLDivElement>(null);
  const lineRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      if (!lineRef.current) return;
      gsap.fromTo(
        lineRef.current,
        { scaleY: 0 },
        {
          scaleY: 1,
          ease: "none",
          scrollTrigger: {
            trigger: lineRef.current.parentElement,
            start: "top 65%",
            end: "bottom 65%",
            scrub: true,
          },
        },
      );
    },
    { scope: rootRef },
  );

  return (
    <section id="experience" className="relative overflow-hidden section-padding">
      <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-[40rem] bg-[radial-gradient(50%_60%_at_50%_0%,rgba(34,211,238,0.07),transparent_70%)]" />
      <div ref={rootRef} className="container-fluid relative mx-auto max-w-6xl">
        <SectionHeading
          icon={Briefcase}
          label="Career & Journey"
          title="Work Experience &"
          highlight="Growth"
          description="A track record of shipping real full-stack products, collaborating with teams and constantly levelling up as an engineer."
        />

        <div className="relative">
          {/* Track + scroll-drawn line */}
          <div className="absolute top-0 bottom-0 left-[11px] w-px bg-white/[0.07] md:left-1/2 md:-translate-x-1/2" />
          <div
            ref={lineRef}
            className="absolute top-0 bottom-0 left-[11px] w-px origin-top bg-gradient-to-b from-primary via-primary/70 to-secondary/30 md:left-1/2 md:-translate-x-1/2"
            style={{ transform: "scaleY(0)" }}
          />

          <div className="space-y-10 md:space-y-16">
            {experiences.map((exp, i) => {
              const right = i % 2 === 0;
              return (
                <div
                  key={`${exp.company}-${exp.period}`}
                  className="relative grid md:grid-cols-2 md:gap-16"
                >
                  {/* Glowing node */}
                  <motion.span
                    initial={{ scale: 0 }}
                    whileInView={{ scale: 1 }}
                    viewport={{ once: true, margin: "-120px" }}
                    transition={{ type: "spring", stiffness: 300, damping: 18 }}
                    className="absolute top-8 left-[5px] z-10 h-[13px] w-[13px] rounded-full border-2 border-background bg-primary animate-glow-pulse md:left-1/2 md:-translate-x-1/2"
                  />

                  <motion.article
                    initial={{ opacity: 0, x: right ? 70 : -70, filter: "blur(6px)" }}
                    whileInView={{ opacity: 1, x: 0, filter: "blur(0px)" }}
                    viewport={{ once: true, margin: "-100px" }}
                    transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
                    className={`card-dark group ml-9 p-6 sm:p-7 md:ml-0 ${
                      right ? "md:col-start-2" : "md:col-start-1"
                    }`}
                  >
                    <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                      <span className="pill-badge !rounded-md !px-2.5 !py-1 !text-[11px]">
                        {exp.category}
                      </span>
                      <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
                        <Calendar className="h-3.5 w-3.5" />
                        {exp.period}
                      </span>
                    </div>

                    <h3 className="font-display text-xl font-bold tracking-tight text-white transition-colors duration-300 group-hover:text-primary sm:text-[1.4rem]">
                      {exp.role}
                    </h3>
                    <p className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm">
                      <span className="font-semibold text-primary">{exp.company}</span>
                      <span className="h-1 w-1 rounded-full bg-white/25" />
                      <span className="flex items-center gap-1 text-muted-foreground">
                        <MapPin className="h-3.5 w-3.5" />
                        {exp.location}
                      </span>
                    </p>

                    <p className="mt-4 text-sm leading-relaxed text-white/70">
                      {exp.description}
                    </p>

                    <ul className="mt-4 space-y-2.5">
                      {exp.highlights.map((h, hi) => (
                        <li key={hi} className="flex items-start gap-2.5 text-[13px] leading-relaxed text-muted-foreground">
                          <CheckCircle2 className="mt-0.5 h-4 w-4 flex-shrink-0 text-primary/80" />
                          {h}
                        </li>
                      ))}
                    </ul>

                    {exp.tech && exp.tech.length > 0 && (
                      <div className="mt-5 flex flex-wrap gap-1.5 border-t border-white/[0.06] pt-5">
                        {exp.tech.map((t) => (
                          <span key={t} className="chip transition-colors duration-300 hover:border-primary/30 hover:text-primary">
                            {t}
                          </span>
                        ))}
                      </div>
                    )}
                  </motion.article>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
