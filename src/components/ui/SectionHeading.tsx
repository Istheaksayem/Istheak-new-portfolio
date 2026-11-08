"use client";

import { motion } from "motion/react";
import type { LucideIcon } from "lucide-react";

interface SectionHeadingProps {
  label: string;
  title: string;
  /** Trailing phrase rendered in the teal accent (e.g. "Leadership"). */
  highlight?: string;
  description?: string;
  icon?: LucideIcon;
  align?: "center" | "left";
}

const EASE = [0.16, 1, 0.3, 1] as const;

const WORD = {
  hidden: { y: "110%" },
  show: { y: 0, transition: { duration: 0.8, ease: EASE } },
};

export function SectionHeading({
  label,
  title,
  highlight,
  description,
  icon: Icon,
  align = "center",
}: SectionHeadingProps) {
  const words = title.split(" ");
  const centered = align === "center";

  return (
    <div className={`mb-14 sm:mb-16 ${centered ? "text-center" : "text-left"}`}>
      <motion.span
        initial={{ opacity: 0, scale: 0.85, y: 8 }}
        whileInView={{ opacity: 1, scale: 1, y: 0 }}
        viewport={{ once: true, margin: "-60px" }}
        transition={{ duration: 0.6, ease: EASE }}
        className="pill-badge mb-5"
      >
        {Icon && <Icon className="h-3.5 w-3.5" />}
        {label}
      </motion.span>

      <motion.h2
        initial="hidden"
        whileInView="show"
        viewport={{ once: true, margin: "-60px" }}
        variants={{
          hidden: {},
          show: { transition: { staggerChildren: 0.06, delayChildren: 0.08 } },
        }}
        className={`font-display text-[clamp(2rem,5.2vw,3.4rem)] font-extrabold leading-[1.08] tracking-[-0.03em] ${
          centered ? "mx-auto max-w-3xl" : "max-w-3xl"
        }`}
      >
        {words.map((w, i) => (
          <span key={i} className="-mb-[0.1em] inline-block overflow-hidden pb-[0.14em] align-bottom">
            <motion.span
              variants={WORD}
              className="inline-block"
            >
              {w}&nbsp;
            </motion.span>
          </span>
        ))}
        {highlight && (
          <span className="-mb-[0.1em] inline-block overflow-hidden pb-[0.14em] align-bottom">
            <motion.span
              variants={WORD}
              className="text-gradient inline-block"
            >
              {highlight}
            </motion.span>
          </span>
        )}
      </motion.h2>

      {description && (
        <motion.p
          initial={{ opacity: 0, y: 16, filter: "blur(6px)" }}
          whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.7, delay: 0.3, ease: EASE }}
          className={`mt-5 max-w-2xl text-[15px] leading-relaxed text-muted-foreground sm:text-lg ${
            centered ? "mx-auto" : ""
          }`}
        >
          {description}
        </motion.p>
      )}
    </div>
  );
}
