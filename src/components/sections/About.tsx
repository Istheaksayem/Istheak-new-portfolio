"use client";

import { useRef } from "react";
import Image from "next/image";
import { motion, useScroll, useTransform } from "motion/react";
import { Download, Rocket, Sprout, Code2, UserRound } from "lucide-react";
import { profile } from "@/data/profile";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { SectionBackground } from "@/components/ui/SectionBackground";

const TIMELINE = [
  { year: "2024", label: "Started Coding", icon: Sprout },
  { year: "2025", label: "Built Real-world Projects", icon: Code2 },
  { year: "2026", label: "Building Products & Experiences", icon: Rocket },
];

const EASE = [0.16, 1, 0.3, 1] as const;

export function About() {
  const imgWrap = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: imgWrap, offset: ["start end", "end start"] });
  const imgY = useTransform(scrollYProgress, [0, 1], ["-8%", "8%"]);

  return (
    <section id="about" className="relative overflow-hidden section-padding">
      <SectionBackground variant="about" />
      <div className="container-fluid mx-auto max-w-6xl">
        <SectionHeading
          icon={UserRound}
          label="About Me"
          title="I Don't Just Write Code. I Build"
          highlight="Experiences."
        />

        <div className="grid items-center gap-12 lg:grid-cols-[1fr_0.85fr] lg:gap-16">
          <div>
            <div className="space-y-5">
              {profile.bio.map((paragraph, i) => (
                <motion.p
                  key={i}
                  initial={{ opacity: 0, y: 24, filter: "blur(6px)" }}
                  whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                  viewport={{ once: true, margin: "-60px" }}
                  transition={{ duration: 0.8, delay: i * 0.12, ease: EASE }}
                  className="text-[15px] leading-relaxed text-white/70 sm:text-lg"
                >
                  {paragraph}
                </motion.p>
              ))}
            </div>

            <div className="mt-10 grid gap-3 sm:grid-cols-3">
              {TIMELINE.map((item, i) => (
                <motion.div
                  key={item.year}
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.7, delay: 0.1 + i * 0.1, ease: EASE }}
                  whileHover={{ y: -4 }}
                  className="card-dark group p-4"
                >
                  <item.icon className="mb-3 h-4 w-4 text-primary transition-transform duration-500 group-hover:scale-125" />
                  <p className="font-display text-xl font-extrabold text-white">{item.year}</p>
                  <p className="mt-1 text-xs leading-snug text-muted-foreground">{item.label}</p>
                </motion.div>
              ))}
            </div>

            <motion.a
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.4, duration: 0.6 }}
              href={profile.resumeUrl}
              target="_blank"
              rel="noopener noreferrer"
              data-cursor="link"
              className="btn-ghost group mt-10 h-12 px-6 text-sm"
            >
              <Download className="h-4 w-4 text-primary transition-transform duration-300 group-hover:translate-y-0.5" />
              View Resume
            </motion.a>
          </div>

          <motion.div
            ref={imgWrap}
            initial={{ clipPath: "inset(100% 0 0 0 round 1.5rem)", opacity: 0 }}
            whileInView={{ clipPath: "inset(0% 0 0 0 round 1.5rem)", opacity: 1 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ duration: 1.2, ease: EASE }}
            className="group relative mx-auto aspect-[4/5] w-full max-w-md overflow-hidden rounded-3xl border border-white/[0.08]"
          >
            <motion.div style={{ y: imgY }} className="absolute -inset-[10%]">
              <Image
                src={profile.image}
                alt={profile.name}
                fill
                className="object-cover object-top transition-[filter,transform] duration-700 [filter:grayscale(0.35)_brightness(0.8)] group-hover:scale-105 group-hover:[filter:grayscale(0)_brightness(0.95)]"
                sizes="(max-width: 1024px) 100vw, 40vw"
              />
            </motion.div>
            <div className="absolute inset-0 bg-[#0e7490] opacity-30 mix-blend-color transition-opacity duration-700 group-hover:opacity-0" />
            <div className="absolute inset-0 bg-gradient-to-t from-[#05070a] via-[#05070a]/10 to-transparent" />
            <div className="absolute inset-x-0 bottom-0 p-6">
              <span className="pill-badge mb-3">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" /> Based in Bangladesh
              </span>
              <p className="font-display text-xl font-bold text-white">{profile.name}</p>
              <p className="text-sm text-white/60">{profile.title}</p>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
