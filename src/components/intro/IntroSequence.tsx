"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { profile } from "@/data/profile";
import { projects } from "@/data/projects";
import { gradientAt } from "@/lib/gradient";
import { markIntroDone } from "@/lib/intro";
import { renderScramble } from "@/lib/scramble";
import { IntroParticles, type ParticlesHandle } from "./IntroParticles";

gsap.registerPlugin(useGSAP);

const SEEN_KEY = "intro-seen";
const PROMPT = "> looking_for --role";
const HOOK_1 = "FULL-STACK";
const HOOK_2 = "DEVELOPER?";
const NAME_1 = "ISTHEAK";
const NAME_2 = "AHMED";
const ROLE = "MERN Stack · Full-Stack Engineer";
const SATELLITES = ["React", "Node", "Next", "Mongo"];
const SKILLS = [
  "Next.js · React · TypeScript",
  "Node.js · Express · Socket.io",
  "MongoDB · JWT · Stripe",
  "Pixel-perfect, responsive UI",
];
const STATS = profile.stats.slice(0, 3);
const SHOWCASE = projects.filter((p) => p.image).slice(0, 4);
const CTA = ["Let's", "build", "something", "that"];

type LenisLike = { stop: () => void; start: () => void };
const getLenis = () => (window as unknown as { lenis?: LenisLike }).lenis;

function readSeen() {
  try {
    return sessionStorage.getItem(SEEN_KEY) === "1";
  } catch {
    return false;
  }
}
function writeSeen() {
  try {
    sessionStorage.setItem(SEEN_KEY, "1");
  } catch {
    /* storage unavailable — intro will simply replay */
  }
}

/** Jump straight to the iris handoff (no-op once it has started). */
function skipToHandoff(tl: gsap.core.Timeline | null) {
  if (!tl) return;
  const handoff = tl.labels.handoff ?? 0;
  if (tl.time() < handoff) tl.seek(handoff);
}

/** Types `text` into `el` as `p` goes 0→1. */
const typeInto = (el: Element | null, text: string, p: number) => {
  if (el) el.textContent = text.slice(0, Math.round(text.length * p));
};

/**
 * Full-screen cinematic intro reel: hook → identity → skills & stats →
 * project showcase → CTA → iris handoff into the Hero. Plays in full once
 * per tab session, a ~1.5s version afterwards, and not at all for
 * reduced-motion users. Skippable with the button, Esc or Enter.
 */
export function IntroSequence() {
  const rootRef = useRef<HTMLDivElement>(null);
  const particles = useRef<ParticlesHandle>(null);
  const tlRef = useRef<gsap.core.Timeline | null>(null);
  const [mode, setMode] = useState<"pending" | "full" | "short" | "done">("pending");
  const done = mode === "done";
  const short = mode === "short";

  // Decide which version to play (client-only: sessionStorage + media query).
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      markIntroDone();
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setMode("done");
      return;
    }
    setMode(readSeen() ? "short" : "full");
  }, []);

  // Lock scrolling while the intro is on screen.
  useEffect(() => {
    if (done) return;
    const html = document.documentElement;
    const prev = html.style.overflow;
    html.style.overflow = "hidden";
    getLenis()?.stop();
    // Lenis mounts after us — stop it once it exists.
    const raf = requestAnimationFrame(() => getLenis()?.stop());
    return () => {
      cancelAnimationFrame(raf);
      html.style.overflow = prev;
      getLenis()?.start();
    };
  }, [done]);

  useGSAP(
    () => {
      const root = rootRef.current;
      if (!root || mode === "pending" || mode === "done") return;
      const q = gsap.utils.selector(root);
      const isShort = mode === "short";
      const finish = () => {
        writeSeen();
        setMode("done");
      };

      // Particle intensity proxy
      const glow = { v: 0 };
      const setGlow = () => particles.current?.setIntensity(glow.v);

      // Iris radius needed to uncover the whole viewport
      const irisMax = () => Math.hypot(window.innerWidth, window.innerHeight) / 2 + 40;

      const tl = gsap.timeline({ onComplete: finish });
      tlRef.current = tl;

      // Endless ambient motion (outside the master timeline)
      gsap.to(q(".id-ring"), { rotate: 360, duration: 6, ease: "none", repeat: -1 });
      gsap.to(q(".id-orbit"), { rotate: 360, duration: 16, ease: "none", repeat: -1 });
      gsap.to(q(".id-sat"), { rotate: -360, duration: 16, ease: "none", repeat: -1 });
      gsap.to(q(".intro-aurora"), {
        xPercent: 8,
        yPercent: -6,
        scale: 1.15,
        duration: 6,
        ease: "sine.inOut",
        yoyo: true,
        repeat: -1,
      });

      const hookEls = [q(".hook-1"), q(".hook-2")];
      const scramble = (
        line: number,
        text: string,
        at: gsap.Position,
        duration = 1,
      ) => {
        const p = { v: 0 };
        tl.to(
          p,
          {
            v: 1,
            duration,
            ease: "power1.inOut",
            onUpdate: () => renderScramble(hookEls[line], text, p.v),
          },
          at,
        );
      };

      // ── Boot ──
      tl.addLabel("boot")
        .to(glow, { v: 1, duration: 1.2, ease: "power2.out", onUpdate: setGlow }, 0)
        .from(q(".intro-aurora"), { opacity: 0, duration: 1.2 }, 0);

      if (isShort) {
        // ── Short replay: name decode → iris ──
        tl.set(q(".s-hook"), { autoAlpha: 1 }, 0)
          .from(q(".hook-word"), { opacity: 0, y: 20, filter: "blur(10px)", duration: 0.4 }, 0.1);
        scramble(0, NAME_1, 0.1, 0.6);
        scramble(1, NAME_2, 0.2, 0.6);
        tl.addLabel("handoff", 1.0);
      } else {
        // ── 1. Hook ──
        const typed = { v: 0 };
        tl.set(q(".s-hook"), { autoAlpha: 1 }, 0)
          .from(q(".hook-prompt"), { opacity: 0, duration: 0.3 }, 0.3)
          .to(
            typed,
            {
              v: 1,
              duration: 0.7,
              ease: "steps(20)",
              onUpdate: () => typeInto(q(".hook-type")[0], PROMPT, typed.v),
            },
            0.45,
          )
          .addLabel("hook", 1.15)
          .from(q(".hook-word"), { opacity: 0, filter: "blur(16px)", scale: 1.15, duration: 0.6, ease: "power3.out" }, "hook");
        scramble(0, HOOK_1, "hook", 0.9);
        scramble(1, HOOK_2, "hook+=0.12", 0.9);
        // chromatic glitch on settle
        const glitch = { immediateRender: false, ease: "power2.out", duration: 0.35 };
        tl.fromTo(q(".hook-ghost-a"), { x: -14, opacity: 0.9 }, { x: 0, opacity: 0, ...glitch }, "hook+=1.0")
          .fromTo(q(".hook-ghost-b"), { x: 14, opacity: 0.9 }, { x: 0, opacity: 0, ...glitch }, "<")
          .fromTo(q(".hook-word"), { scale: 1.06 }, { scale: 1, ...glitch, duration: 0.4, ease: "back.out(3)" }, "<");

        // ── 2. Diagonal wipe ──
        tl.addLabel("wipe", "hook+=1.85")
          .fromTo(q(".intro-wipe"), { x: 0, xPercent: -130, skewX: -18 }, { x: 0, xPercent: 130, skewX: -18, duration: 0.9, ease: "power3.inOut" }, "wipe")
          .call(() => particles.current?.burst(0.5, 0.5, 7), [], "wipe+=0.45")
          .set(q(".s-hook"), { autoAlpha: 0 }, "wipe+=0.45")
          .set(q(".s-id"), { autoAlpha: 1 }, "wipe+=0.45");

        // ── 3. Identity ──
        const role = { v: 0 };
        tl.addLabel("id", "wipe+=0.5")
          .from(q(".id-avatar"), { scale: 0, rotate: -30, duration: 0.8, ease: "back.out(1.6)" }, "id")
          .fromTo(
            q(".id-img"),
            { clipPath: "circle(0% at 50% 50%)" },
            { clipPath: "circle(50% at 50% 50%)", duration: 0.8, ease: "power3.out" },
            "id+=0.2",
          )
          .from(q(".id-sat"), { scale: 0, opacity: 0, duration: 0.5, stagger: 0.08, ease: "back.out(2)" }, "id+=0.45")
          .from(q(".id-hello"), { opacity: 0, x: -20, filter: "blur(8px)", duration: 0.5 }, "id+=0.35")
          .from(
            q(".id-char"),
            {
              opacity: 0,
              rotateY: 100,
              rotateX: -40,
              z: -300,
              yPercent: 40,
              filter: "blur(10px)",
              duration: 0.9,
              stagger: 0.045,
              ease: "expo.out",
            },
            "id+=0.5",
          )
          .from(q(".id-role"), { opacity: 0, duration: 0.2 }, "id+=1.1")
          .to(
            role,
            { v: 1, duration: 0.7, ease: "none", onUpdate: () => typeInto(q(".id-role-text")[0], ROLE, role.v) },
            "id+=1.1",
          )
          .fromTo(q(".id-glow"), { opacity: 0, scale: 0.6 }, { opacity: 1, scale: 1, duration: 1.2, ease: "power2.out" }, "id+=0.3");

        // ── 4. Skills + stats ──
        tl.addLabel("skills", "id+=2.3")
          .to(q(".s-id"), { scale: 1.18, opacity: 0, filter: "blur(12px)", duration: 0.5, ease: "power2.in" }, "skills")
          .set(q(".s-skills"), { autoAlpha: 1 }, "skills+=0.3")
          .from(q(".s-skills"), { scale: 0.85, filter: "blur(12px)", opacity: 0, duration: 0.6, ease: "power3.out" }, "skills+=0.3")
          .from(q(".sk-line"), { opacity: 0, x: -24, duration: 0.35, stagger: 0.12, ease: "power2.out" }, "skills+=0.55")
          .from(q(".sk-check"), { scale: 0, duration: 0.3, stagger: 0.12, ease: "back.out(3)" }, "skills+=0.7")
          .from(q(".st-item"), { opacity: 0, y: 30, duration: 0.5, stagger: 0.1, ease: "power3.out" }, "skills+=0.55");
        q(".st-num").forEach((el, i) => {
          const c = { v: 0 };
          tl.to(
            c,
            {
              v: STATS[i].value,
              duration: 1,
              ease: "power2.out",
              onUpdate: () => {
                el.textContent = String(Math.round(c.v));
              },
            },
            `skills+=${0.6 + i * 0.1}`,
          );
        });

        // ── 5. Showcase ──
        tl.addLabel("show", "skills+=1.75")
          .to(q(".s-skills"), { y: -80, opacity: 0, filter: "blur(10px)", duration: 0.45, ease: "power2.in" }, "show")
          .set(q(".s-show"), { autoAlpha: 1 }, "show+=0.3")
          .from(q(".sh-word"), { yPercent: 110, duration: 0.6, stagger: 0.06, ease: "power3.out" }, "show+=0.3")
          .from(
            q(".sh-card"),
            { y: () => window.innerHeight * 0.7, rotateX: -55, opacity: 0, duration: 0.9, stagger: 0.1, ease: "power3.out" },
            "show+=0.45",
          )
          .fromTo(q(".sh-fan"), { rotateY: -16 }, { rotateY: 12, duration: 2.4, ease: "none" }, "show+=0.45")
          .fromTo(q(".sh-sweep"), { xPercent: -160 }, { xPercent: 160, duration: 0.9, stagger: 0.12, ease: "power2.inOut" }, "show+=1.2");

        // ── 6. CTA ──
        tl.addLabel("cta", "show+=2.35")
          .to(q(".sh-card"), { z: 400, opacity: 0, filter: "blur(10px)", duration: 0.5, stagger: 0.04, ease: "power2.in" }, "cta")
          .to(q(".sh-head"), { opacity: 0, y: -30, duration: 0.4 }, "cta")
          .set(q(".s-show"), { autoAlpha: 0 }, "cta+=0.6")
          .set(q(".s-cta"), { autoAlpha: 1 }, "cta+=0.35")
          .from(q(".cta-avatar"), { scale: 0, duration: 0.6, ease: "back.out(2)" }, "cta+=0.35")
          .from(q(".cta-word"), { opacity: 0, y: 40, filter: "blur(10px)", duration: 0.5, stagger: 0.09, ease: "power3.out" }, "cta+=0.5")
          .fromTo(q(".cta-line"), { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.5, ease: "power2.inOut" }, "cta+=1.05")
          .addLabel("handoff", "cta+=1.75");
      }

      // ── 7. Handoff: iris opens onto the live Hero ──
      tl.call(markIntroDone, [], "handoff+=0.05")
        .call(() => particles.current?.burst(0.5, 0.5, 4), [], "handoff+=0.05")
        .to(q(".intro-content"), { scale: 0.92, opacity: 0, filter: "blur(8px)", duration: 0.5, ease: "power2.in" }, "handoff")
        .fromTo(
          root,
          { "--iris": "0px" },
          { "--iris": () => `${irisMax()}px`, duration: 0.9, ease: "power3.in" },
          "handoff+=0.05",
        )
        .to(q(".intro-ui"), { opacity: 0, duration: 0.3 }, "handoff");

      // Progress bar spans the whole reel
      tl.fromTo(q(".intro-progress"), { scaleX: 0 }, { scaleX: 1, duration: tl.duration(), ease: "none" }, 0);

      return () => {
        tlRef.current = null;
      };
    },
    { scope: rootRef, dependencies: [mode] },
  );

  const skip = () => skipToHandoff(tlRef.current);

  useEffect(() => {
    if (done) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" || e.key === "Enter") skipToHandoff(tlRef.current);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [done]);

  if (done) return null;

  const hookWord = (
    cls: string,
    extra = "",
  ) => (
    <span className={`absolute inset-0 ${extra}`} aria-hidden>
      <span className={`hook-1 block ${cls}`} />
      <span className={`hook-2 block ${cls}`} />
    </span>
  );

  return (
    <div
      ref={rootRef}
      role="dialog"
      aria-modal="true"
      aria-label="Intro"
      className="fixed inset-0 z-[200] overflow-hidden bg-[#05070a] text-white motion-reduce:hidden"
      style={{
        ["--iris" as string]: "0px",
        maskImage: "radial-gradient(circle at 50% 50%, transparent var(--iris), #000 calc(var(--iris) + 1.5px))",
        WebkitMaskImage:
          "radial-gradient(circle at 50% 50%, transparent var(--iris), #000 calc(var(--iris) + 1.5px))",
      }}
    >
      {/* Ambient background */}
      <div className="intro-aurora pointer-events-none absolute -inset-[20%] bg-[radial-gradient(40%_35%_at_30%_35%,rgba(45,212,191,0.16),transparent_70%),radial-gradient(35%_30%_at_72%_65%,rgba(59,130,246,0.16),transparent_70%)]" />
      <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(rgba(34,211,238,0.05)_1px,transparent_1px),linear-gradient(90deg,rgba(34,211,238,0.05)_1px,transparent_1px)] bg-[size:56px_56px] [mask-image:radial-gradient(70%_60%_at_50%_50%,#000,transparent)]" />
      <IntroParticles ref={particles} />
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(120%_85%_at_50%_50%,transparent_45%,rgba(3,5,7,0.9)_100%)]" />

      <div className="intro-content absolute inset-0">
        {/* ── Scene 1: Hook ── */}
        <div className="s-hook invisible absolute inset-0 flex flex-col items-center justify-center px-4 text-center">
          {!short && (
            <p className="hook-prompt mb-5 font-mono text-sm text-cyan-200/80 sm:text-base">
              <span className="hook-type" />
              <span className="ml-0.5 inline-block h-[1.1em] w-[0.55em] translate-y-[0.15em] animate-pulse bg-cyan-300" />
            </p>
          )}
          <h2
            aria-label={short ? `${NAME_1} ${NAME_2}` : "Full-stack developer?"}
            className="hook-word relative font-display text-[clamp(2.4rem,11vw,7.5rem)] font-extrabold leading-[0.95] tracking-[-0.03em] whitespace-nowrap"
          >
            {/* sizing copy (keeps layout stable while glyphs scramble) */}
            <span className="invisible block" aria-hidden>
              <span className="block">{short ? NAME_1 : HOOK_1}</span>
              <span className="block">{short ? NAME_2 : HOOK_2}</span>
            </span>
            {hookWord("text-[#2dd4bf] mix-blend-screen", "hook-ghost-a opacity-0")}
            {hookWord("text-[#f43f5e] mix-blend-screen", "hook-ghost-b opacity-0")}
            {hookWord(
              "bg-gradient-to-r from-[#2dd4bf] via-[#22d3ee] to-[#3b82f6] bg-clip-text text-transparent drop-shadow-[0_0_30px_rgba(34,211,238,0.35)]",
            )}
          </h2>
        </div>

        {/* ── Diagonal wipe ── */}
        <div className="intro-wipe pointer-events-none absolute -inset-y-10 left-[-30%] w-[160%] bg-gradient-to-r from-[#0f766e] via-[#22d3ee] to-[#2563eb] shadow-[0_0_80px_rgba(34,211,238,0.6)]"
          style={{ transform: "translateX(-200%) skewX(-18deg)" }}
        />

        {/* ── Scene 3: Identity ── */}
        <div className="s-id invisible absolute inset-0 flex flex-col items-center justify-center gap-8 px-5 md:flex-row md:gap-14">
          <div className="id-glow pointer-events-none absolute left-1/2 top-1/2 h-[60vmin] w-[60vmin] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(34,211,238,0.18),transparent_65%)]" />
          <div className="id-avatar relative h-40 w-40 shrink-0 sm:h-52 sm:w-52">
            <div className="id-ring absolute -inset-[4px] rounded-full bg-[conic-gradient(from_0deg,#2dd4bf,#22d3ee,#3b82f6,transparent_70%,#2dd4bf)]" />
            <div className="absolute inset-0 rounded-full bg-[#05070a]" />
            <div className="id-img absolute inset-[6px] overflow-hidden rounded-full">
              <Image src={profile.image} alt="" fill priority sizes="208px" className="object-cover object-[50%_25%]" />
            </div>
            <div className="id-orbit absolute inset-0">
              {SATELLITES.map((s, i) => {
                const a = (i / SATELLITES.length) * 360 + 20;
                return (
                  <div
                    key={s}
                    className="absolute left-1/2 top-1/2"
                    style={{ transform: `rotate(${a}deg) translateX(clamp(104px, 15vw, 136px)) rotate(${-a}deg)` }}
                  >
                    <span className="id-sat block -translate-x-1/2 -translate-y-1/2 rounded-full border border-cyan-300/30 bg-[#06141a]/90 px-2.5 py-1 font-mono text-[10px] text-cyan-200 shadow-[0_0_14px_rgba(34,211,238,0.35)] sm:text-xs">
                      {s}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="relative text-center md:text-left">
            <p className="id-hello font-display text-lg font-light italic text-white/70 sm:text-2xl">Hello, I&apos;m</p>
            <h2
              aria-label={`${NAME_1} ${NAME_2}`}
              className="mt-1 font-display text-[clamp(2.6rem,9vw,6.5rem)] font-extrabold leading-[0.92] tracking-[-0.035em] [perspective:800px]"
            >
              <span aria-hidden className="block whitespace-nowrap [transform-style:preserve-3d]">
                {NAME_1.split("").map((ch, i) => (
                  <span key={i} className="id-char inline-block">
                    {ch}
                  </span>
                ))}
              </span>
              <span aria-hidden className="block whitespace-nowrap [transform-style:preserve-3d]">
                {NAME_2.split("").map((ch, i) => (
                  <span
                    key={i}
                    className="id-char inline-block"
                    style={{ color: gradientAt(i / (NAME_2.length - 1)), textShadow: "0 0 40px rgba(34,211,238,0.3)" }}
                  >
                    {ch}
                  </span>
                ))}
              </span>
            </h2>
            <p className="id-role mt-4 font-mono text-xs text-cyan-200/90 sm:text-sm">
              <span className="text-white/40">{"// "}</span>
              <span className="id-role-text" />
              <span className="ml-0.5 inline-block h-[1em] w-[0.5em] translate-y-[0.15em] animate-pulse bg-cyan-300/80" />
            </p>
          </div>
        </div>

        {/* ── Scene 4: Skills + stats ── */}
        <div className="s-skills invisible absolute inset-0 flex flex-col items-center justify-center gap-8 px-5 md:flex-row md:gap-12">
          <div className="w-full max-w-md overflow-hidden rounded-2xl border border-cyan-300/15 bg-[#071017]/80 shadow-[0_30px_80px_-20px_rgba(34,211,238,0.25)] backdrop-blur">
            <div className="flex items-center gap-2 border-b border-white/5 px-4 py-2.5">
              <span className="h-2.5 w-2.5 rounded-full bg-[#ff5f57]" />
              <span className="h-2.5 w-2.5 rounded-full bg-[#febc2e]" />
              <span className="h-2.5 w-2.5 rounded-full bg-[#28c840]" />
              <span className="ml-2 font-mono text-[11px] text-white/40">~/istheak — zsh</span>
            </div>
            <div className="space-y-2.5 p-5 font-mono text-[13px] sm:text-sm">
              <p className="sk-line text-white/50">
                <span className="text-cyan-300">$</span> npm run stack
              </p>
              {SKILLS.map((s) => (
                <p key={s} className="sk-line flex items-center gap-3 text-white/85">
                  <span className="sk-check inline-flex h-5 w-5 items-center justify-center rounded-md bg-emerald-400/15 text-emerald-300">✓</span>
                  {s}
                </p>
              ))}
            </div>
          </div>

          <div className="flex gap-6 sm:gap-10 md:flex-col md:gap-6">
            {STATS.map((s) => (
              <div key={s.label} className="st-item">
                <div className="font-display text-4xl font-extrabold tabular-nums sm:text-6xl">
                  <span className="st-num bg-gradient-to-b from-white to-cyan-200 bg-clip-text text-transparent">0</span>
                  <span className="text-cyan-300">{s.suffix}</span>
                </div>
                <div className="mt-1 text-[11px] uppercase tracking-[0.2em] text-white/50 sm:text-xs">{s.label}</div>
              </div>
            ))}
          </div>
        </div>

        {/* ── Scene 5: Showcase ── */}
        <div className="s-show invisible absolute inset-0 flex flex-col items-center justify-center px-4">
          <h3 className="sh-head mb-10 text-center font-display text-[clamp(1.5rem,4vw,3rem)] font-bold tracking-tight sm:mb-14">
            {["Turning", "ideas", "into"].map((w) => (
              <span key={w} className="inline-block overflow-hidden pb-1 align-bottom">
                <span className="sh-word inline-block pr-[0.25em] text-white/85">{w}</span>
              </span>
            ))}
            <span className="inline-block overflow-hidden pb-1 align-bottom">
              <span className="sh-word inline-block bg-gradient-to-r from-[#2dd4bf] via-[#22d3ee] to-[#3b82f6] bg-clip-text text-transparent">
                powerful products
              </span>
            </span>
          </h3>
          <div className="[perspective:1400px]">
            <div className="sh-fan flex items-center justify-center [transform-style:preserve-3d]">
              {SHOWCASE.map((p, i) => {
                const mid = (SHOWCASE.length - 1) / 2;
                const off = i - mid;
                return (
                  <div
                    key={p.title}
                    className={`-mx-[5vw] sm:-mx-6 ${i === SHOWCASE.length - 1 ? "hidden sm:block" : ""}`}
                    style={{ transform: `rotateY(${-off * 14}deg) translateZ(${-Math.abs(off) * 60}px) translateY(${Math.abs(off) * 14}px)` }}
                  >
                    <div className="sh-card relative w-[36vw] max-w-[300px] overflow-hidden rounded-xl border border-white/10 bg-[#0b1318] shadow-[0_40px_80px_-30px_rgba(0,0,0,0.9),0_0_40px_-10px_rgba(34,211,238,0.35)] sm:w-[26vw]">
                      <div className="flex items-center gap-1.5 border-b border-white/5 px-3 py-2">
                        <span className="h-2 w-2 rounded-full bg-[#ff5f57]" />
                        <span className="h-2 w-2 rounded-full bg-[#febc2e]" />
                        <span className="h-2 w-2 rounded-full bg-[#28c840]" />
                        <span className="ml-2 truncate font-mono text-[9px] text-white/40">{p.title}</span>
                      </div>
                      <div className="relative aspect-[16/10]">
                        <Image src={p.image!} alt="" fill sizes="(max-width: 640px) 36vw, 300px" className="object-cover object-top" />
                        <div className="absolute inset-0 overflow-hidden">
                          <div className="sh-sweep absolute inset-y-0 left-1/4 w-1/2 -skew-x-12 bg-gradient-to-r from-transparent via-white/25 to-transparent" />
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* ── Scene 6: CTA ── */}
        <div className="s-cta invisible absolute inset-0 flex flex-col items-center justify-center px-5 text-center">
          <div className="cta-avatar relative mb-8 h-20 w-20 rounded-full bg-[conic-gradient(from_0deg,#2dd4bf,#22d3ee,#3b82f6,#2dd4bf)] p-[3px] shadow-[0_0_40px_rgba(34,211,238,0.4)] sm:h-24 sm:w-24">
            <div className="relative h-full w-full overflow-hidden rounded-full">
              <Image src={profile.image} alt="" fill sizes="96px" className="object-cover object-[50%_25%]" />
            </div>
          </div>
          <p className="font-display text-[clamp(1.9rem,6vw,4.5rem)] font-extrabold leading-[1.05] tracking-[-0.03em]">
            {CTA.map((w) => (
              <span key={w} className="cta-word mr-[0.25em] inline-block">
                {w}
              </span>
            ))}
            <span className="cta-word relative inline-block">
              <span className="bg-gradient-to-r from-[#2dd4bf] via-[#22d3ee] to-[#3b82f6] bg-clip-text text-transparent">ships.</span>
              <svg aria-hidden viewBox="0 0 200 20" preserveAspectRatio="none" className="absolute -bottom-2 left-0 h-3 w-full sm:-bottom-3 sm:h-4">
                <path
                  className="cta-line"
                  d="M2 14 C 50 4, 120 4, 198 12"
                  pathLength={1}
                  strokeDasharray="1"
                  strokeDashoffset="1"
                  fill="none"
                  stroke="#22d3ee"
                  strokeWidth="4"
                  strokeLinecap="round"
                />
              </svg>
            </span>
          </p>
        </div>
      </div>

      {/* ── UI chrome ── */}
      <div className="intro-ui">
        <div className="absolute left-5 top-5 font-display text-sm font-bold tracking-tight text-white/80 sm:left-8 sm:top-7">
          Istheak<span className="text-cyan-300">.</span>
        </div>
        <button
          type="button"
          autoFocus
          onClick={skip}
          className="absolute bottom-6 right-5 z-10 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-2 font-mono text-[11px] uppercase tracking-[0.2em] text-white/70 backdrop-blur transition hover:border-cyan-300/50 hover:text-white sm:right-8"
        >
          Skip <span aria-hidden className="text-cyan-300">↵</span>
        </button>
        <div className="absolute inset-x-0 bottom-0 h-[2px] bg-white/5">
          <div className="intro-progress h-full origin-left scale-x-0 bg-gradient-to-r from-[#2dd4bf] via-[#22d3ee] to-[#3b82f6]" />
        </div>
      </div>
    </div>
  );
}
