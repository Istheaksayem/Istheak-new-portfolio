"use client";

import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { ArrowDown, Code2 } from "lucide-react";
import { profile } from "@/data/profile";
import { ScrollFrameCanvas } from "@/components/ui/ScrollFrameCanvas";

gsap.registerPlugin(ScrollTrigger);

const LINE_1 = "ISTHEAK";
const LINE_2 = "AHMED";
const CHIPS = ["Next.js", "React", "Node.js", "MongoDB", "TypeScript"];
const PHILOSOPHY = ["I build solutions to", "real-world problems", "through code."];

/** Teal → cyan → blue, sampled per letter so the gradient survives per-char 3D transforms. */
const STOPS = [
  [45, 212, 191],
  [34, 211, 238],
  [59, 130, 246],
];
function gradientAt(t: number) {
  const seg = t < 0.5 ? 0 : 1;
  const lt = t < 0.5 ? t / 0.5 : (t - 0.5) / 0.5;
  const [a, b] = [STOPS[seg], STOPS[seg + 1]];
  const c = a.map((v, i) => Math.round(v + (b[i] - v) * lt));
  return `rgb(${c.join(",")})`;
}

export function scrollToSection(id: string) {
  const el = document.querySelector(id);
  const lenis = (window as unknown as {
    lenis?: { scrollTo: (t: Element, o?: object) => void };
  }).lenis;
  if (lenis && el) lenis.scrollTo(el, { offset: -72 });
  else el?.scrollIntoView({ behavior: "smooth" });
}

export function Hero() {
  const sectionRef = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add(
        {
          motion: "(prefers-reduced-motion: no-preference)",
          reduce: "(prefers-reduced-motion: reduce)",
        },
        (ctx) => {
          const { reduce } = ctx.conditions as { reduce: boolean };
          if (reduce) return;

          // ── 1. Intro: letters fly in from depth with rotation + blur ──
          const intro = gsap.timeline({ delay: 1.6 });
          intro
            .from(".hero-badge", { y: 16, opacity: 0, filter: "blur(8px)", duration: 0.7, ease: "power3.out" })
            .from(
              ".hero-char",
              {
                opacity: 0,
                rotateY: 95,
                rotateX: -30,
                z: -420,
                yPercent: 40,
                filter: "blur(14px)",
                duration: 1.2,
                stagger: { each: 0.055, from: "start" },
                ease: "expo.out",
              },
              "-=0.4",
            )
            .from(".hero-sub", { y: 24, opacity: 0, filter: "blur(6px)", duration: 0.8, ease: "power3.out" }, "-=0.7")
            .from(".hero-chip", { y: 14, opacity: 0, duration: 0.5, stagger: 0.06, ease: "power2.out" }, "-=0.5")
            .from(".hero-scroll", { opacity: 0, y: -10, duration: 0.6 }, "-=0.2");

          // ── 2. Scroll-scrubbed story (frames are scrubbed by ScrollFrameCanvas) ──
          const tl = gsap.timeline({
            defaults: { ease: "none" },
            scrollTrigger: {
              trigger: sectionRef.current,
              start: "top top",
              end: "bottom bottom",
              scrub: 0.6,
            },
          });

          tl.to(".hero-scroll", { opacity: 0, duration: 0.04 }, 0.01)
            .to(
              ".hero-intro",
              { yPercent: -18, opacity: 0, scale: 0.96, filter: "blur(12px)", duration: 0.26, ease: "power1.in" },
              0.06,
            )
            .fromTo(".hero-philo-pill", { opacity: 0, x: -30 }, { opacity: 1, x: 0, duration: 0.08 }, 0.46)
            .fromTo(
              ".hero-philo-line",
              { yPercent: 115, opacity: 0 },
              { yPercent: 0, opacity: 1, duration: 0.12, stagger: 0.04, ease: "power2.out" },
              0.48,
            )
            .fromTo(".hero-philo-sub", { opacity: 0, y: 20, filter: "blur(6px)" }, { opacity: 1, y: 0, filter: "blur(0px)", duration: 0.1 }, 0.6)
            .to(".hero-philo", { opacity: 0, y: -50, filter: "blur(8px)", duration: 0.1 }, 0.8)
            .fromTo(".hero-cta", { autoAlpha: 0, y: 50 }, { autoAlpha: 1, y: 0, duration: 0.08, ease: "power2.out" }, 0.86)
            .fromTo(".hero-fade", { opacity: 0.55 }, { opacity: 1, duration: 0.2 }, 0.8)
            .set({}, {}, 1);
        },
      );

      return () => mm.revert();
    },
    { scope: sectionRef },
  );

  return (
    <section
      ref={sectionRef}
      id="hero"
      className="relative h-[280vh] motion-reduce:h-[100svh] md:h-[400vh]"
    >
      <div className="sticky top-0 h-[100svh] w-full overflow-hidden">
        <ScrollFrameCanvas
          triggerRef={sectionRef}
          fallbackSrc={profile.image}
          fallbackAlt={profile.name}
        />

        {/* Cinematic overlays */}
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(120%_85%_at_50%_45%,transparent_35%,rgba(3,5,7,0.85)_100%)]" />
        <div className="pointer-events-none absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-[#05070a]/90 to-transparent" />
        <div className="hero-fade pointer-events-none absolute inset-x-0 bottom-0 h-[38%] bg-gradient-to-t from-background via-background/70 to-transparent opacity-55" />

        {/* ── Intro block (centered) ── */}
        <div className="hero-intro absolute inset-0 flex items-center justify-center px-4 pt-16">
          <div className="flex max-w-4xl flex-col items-center text-center">
            <span className="hero-badge glass mb-6 inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-[11px] font-medium text-white/80 sm:text-xs">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 shadow-[0_0_8px_#34d399]" />
              MERN Stack Developer
              <span className="text-primary">•</span>
              Full-Stack Engineer
            </span>

            <h1
              aria-label={`${LINE_1} ${LINE_2}`}
              className="font-display text-[clamp(3.1rem,13vw,8.5rem)] font-extrabold leading-[0.9] tracking-[-0.035em] [perspective:900px]"
            >
              <span aria-hidden className="block whitespace-nowrap text-white [transform-style:preserve-3d]">
                {LINE_1.split("").map((ch, i) => (
                  <span key={i} className="hero-char inline-block will-change-transform">
                    {ch}
                  </span>
                ))}
              </span>
              <span aria-hidden className="block whitespace-nowrap [transform-style:preserve-3d]">
                {LINE_2.split("").map((ch, i) => (
                  <span
                    key={i}
                    className="hero-char inline-block will-change-transform"
                    style={{
                      color: gradientAt(i / (LINE_2.length - 1)),
                      textShadow: "0 0 40px rgba(34,211,238,0.25)",
                    }}
                  >
                    {ch}
                  </span>
                ))}
              </span>
            </h1>

            <p className="hero-sub mt-6 max-w-xl text-[15px] leading-relaxed text-white/70 sm:text-lg md:text-xl">
              Full Stack Developer building{" "}
              <span className="font-semibold text-white">scalable MERN applications</span>{" "}
              and{" "}
              <span className="font-semibold text-white">high-performance</span>{" "}
              interactive web experiences.
            </p>

            <div className="mt-6 flex flex-wrap justify-center gap-2">
              {CHIPS.map((c) => (
                <span key={c} className="hero-chip chip !bg-black/40 backdrop-blur-sm">
                  {c}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* ── Philosophy block (left-aligned, revealed mid-scroll) ── */}
        <div className="hero-philo pointer-events-none absolute inset-0 flex items-center px-5 sm:px-10 lg:px-[6vw]">
          <div className="max-w-3xl text-center md:text-left">
            <span className="hero-philo-pill pill-badge opacity-0">
              <Code2 className="h-3.5 w-3.5" /> Philosophy &amp; Vision
            </span>
            <h2 className="mt-5 font-display text-[clamp(2.1rem,5.4vw,4.4rem)] font-extrabold leading-[1.02] tracking-[-0.03em] text-white">
              {PHILOSOPHY.map((line, i) => (
                <span key={line} className="-mb-[0.12em] block overflow-hidden pb-[0.14em]">
                  <span
                    className={`hero-philo-line block opacity-0 ${
                      i === 2 ? "text-gradient" : ""
                    }`}
                  >
                    {line}
                  </span>
                </span>
              ))}
            </h2>
            <p className="hero-philo-sub mt-5 max-w-lg text-base text-white/65 opacity-0 sm:text-lg md:mx-0 mx-auto">
              Translating complex business requirements into fluid, accessible
              and resilient digital architectures.
            </p>
          </div>
        </div>

        {/* ── CTA (end of sequence) ── */}
        <div className="hero-cta absolute inset-x-0 bottom-[9%] flex flex-wrap justify-center gap-3 px-4 invisible opacity-0 motion-reduce:visible motion-reduce:opacity-100">
          <button
            data-cursor="link"
            onClick={() => scrollToSection("#experience")}
            className="btn-primary group h-12 px-7 text-sm"
          >
            Explore Experience
            <ArrowDown className="h-4 w-4 transition-transform duration-300 group-hover:translate-y-0.5" />
          </button>
          <button
            data-cursor="link"
            onClick={() => scrollToSection("#projects")}
            className="btn-ghost h-12 px-7 text-sm"
          >
            View Projects
          </button>
        </div>

        {/* Scroll hint */}
        <div className="hero-scroll absolute bottom-7 left-1/2 flex -translate-x-1/2 flex-col items-center gap-2 text-[10px] font-medium uppercase tracking-[0.3em] text-white/50">
          <span className="flex h-9 w-5 justify-center rounded-full border border-white/25 pt-1.5">
            <span className="h-2 w-0.5 animate-bounce rounded-full bg-primary" />
          </span>
          Scroll
        </div>
      </div>
    </section>
  );
}
