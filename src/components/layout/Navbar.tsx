"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { ArrowUpRight } from "lucide-react";
import type Lenis from "lenis";
import { navLinks } from "@/data/navigation";
import { profile } from "@/data/profile";

function GitHubIcon({ className = "h-[18px] w-[18px]" }: { className?: string }) {
  return (
    <svg className={className} fill="currentColor" viewBox="0 0 24 24" aria-hidden>
      <path fillRule="evenodd" clipRule="evenodd" d="M12 2C6.477 2 2 6.477 2 12c0 4.42 2.865 8.166 6.839 9.489.5.092.682-.217.682-.482 0-.237-.008-.866-.013-1.7-2.782.603-3.369-1.34-3.369-1.34-.454-1.156-1.11-1.462-1.11-1.462-.908-.62.069-.608.069-.608 1.003.07 1.531 1.03 1.531 1.03.892 1.529 2.341 1.087 2.91.831.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 .84-.269 2.75 1.025A9.578 9.578 0 0112 6.836c.85.004 1.705.114 2.504.336 1.909-1.294 2.747-1.025 2.747-1.025.546 1.377.203 2.394.1 2.647.64.699 1.028 1.592 1.028 2.683 0 3.842-2.339 4.687-4.566 4.935.359.309.678.919.678 1.852 0 1.336-.012 2.415-.012 2.743 0 .267.18.578.688.48C19.138 20.161 22 16.418 22 12c0-5.523-4.477-10-10-10z" />
    </svg>
  );
}

export function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeSection, setActiveSection] = useState("#hero");
  const [hovered, setHovered] = useState<string | null>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileOpen]);

  useEffect(() => {
    const observers: IntersectionObserver[] = [];
    for (const href of ["#hero", ...navLinks.map((l) => l.href)]) {
      const el = document.querySelector(href);
      if (!el) continue;
      const observer = new IntersectionObserver(
        ([entry]) => {
          if (entry.isIntersecting) setActiveSection(href);
        },
        { rootMargin: "-45% 0px -50% 0px" },
      );
      observer.observe(el);
      observers.push(observer);
    }
    return () => observers.forEach((o) => o.disconnect());
  }, []);

  const handleClick = (href: string) => {
    setMobileOpen(false);
    const el = document.querySelector(href);
    if (!el) return;
    const lenis = (window as unknown as { lenis?: Lenis }).lenis;
    if (lenis) lenis.scrollTo(el as HTMLElement, { offset: -72 });
    else el.scrollIntoView({ behavior: "smooth" });
  };

  const pillTarget = hovered ?? activeSection;

  return (
    <header className="fixed inset-x-0 top-0 z-50">
      <motion.div
        initial={{ y: -40, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1], delay: 1.7 }}
        className={`border-b transition-[background-color,border-color,backdrop-filter] duration-500 ${
          scrolled || mobileOpen
            ? "border-white/[0.06] bg-[#05070a]/75 backdrop-blur-xl"
            : "border-transparent bg-transparent"
        }`}
      >
        <nav className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:h-[68px] sm:px-6">
          {/* Brand */}
          <button
            onClick={() => handleClick("#hero")}
            className="group flex items-center gap-2.5"
            aria-label="Go to top"
            data-cursor="link"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-[10px] bg-gradient-to-br from-[#5eead4] to-[#22d3ee] text-sm font-extrabold text-[#031317] shadow-[0_0_18px_rgba(34,211,238,0.45)] transition-transform duration-500 group-hover:rotate-[-8deg] group-hover:scale-105">
              IA
            </span>
            <span className="text-left leading-tight">
              <span className="block text-[13px] font-extrabold tracking-wide text-white">
                ISTHEAK AHMED
              </span>
              <span className="flex items-center gap-1.5 text-[10px] font-medium text-white/50">
                <span className="relative flex h-1.5 w-1.5">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                  <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-emerald-400" />
                </span>
                Available for Work
              </span>
            </span>
          </button>

          {/* Center pill */}
          <div
            onMouseLeave={() => setHovered(null)}
            className="hidden items-center gap-0.5 rounded-full border border-white/[0.08] bg-white/[0.03] p-1 backdrop-blur-md lg:flex"
          >
            {navLinks.map((link) => (
              <button
                key={link.href}
                data-cursor="link"
                onMouseEnter={() => setHovered(link.href)}
                onClick={() => handleClick(link.href)}
                className={`relative rounded-full px-4 py-1.5 text-[13px] font-medium transition-colors duration-300 ${
                  activeSection === link.href || hovered === link.href
                    ? "text-white"
                    : "text-white/60"
                }`}
              >
                {pillTarget === link.href && (
                  <motion.span
                    layoutId="nav-pill"
                    transition={{ type: "spring", stiffness: 380, damping: 32 }}
                    className={`absolute inset-0 rounded-full ${
                      activeSection === link.href
                        ? "bg-primary/[0.12] ring-1 ring-primary/30"
                        : "bg-white/[0.07]"
                    }`}
                  />
                )}
                <span className="relative">{link.label}</span>
              </button>
            ))}
          </div>

          {/* Right actions */}
          <div className="flex items-center gap-2 sm:gap-3">
            <a
              href={profile.socials.github}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="GitHub"
              data-cursor="link"
              className="hidden h-9 w-9 items-center justify-center rounded-full text-white/60 transition-all duration-300 hover:bg-white/[0.06] hover:text-primary sm:flex"
            >
              <GitHubIcon />
            </a>
            <button
              data-cursor="link"
              onClick={() => handleClick("#contact")}
              className="btn-primary group hidden h-9 px-4 text-[13px] sm:inline-flex"
            >
              Let&apos;s Talk
              <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            </button>

            <button
              onClick={() => setMobileOpen((o) => !o)}
              className="flex h-10 w-10 items-center justify-center rounded-full border border-white/10 bg-white/[0.03] lg:hidden"
              aria-label="Toggle menu"
              aria-expanded={mobileOpen}
            >
              <div className="flex flex-col gap-1.5">
                <motion.span
                  animate={mobileOpen ? { rotate: 45, y: 6 } : { rotate: 0, y: 0 }}
                  className="block h-px w-5 bg-white"
                />
                <motion.span
                  animate={mobileOpen ? { opacity: 0 } : { opacity: 1 }}
                  className="block h-px w-5 bg-white"
                />
                <motion.span
                  animate={mobileOpen ? { rotate: -45, y: -6 } : { rotate: 0, y: 0 }}
                  className="block h-px w-5 bg-white"
                />
              </div>
            </button>
          </div>
        </nav>
      </motion.div>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, clipPath: "inset(0 0 100% 0)" }}
            animate={{ opacity: 1, clipPath: "inset(0 0 0% 0)" }}
            exit={{ opacity: 0, clipPath: "inset(0 0 100% 0)" }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="fixed inset-x-0 top-16 bottom-0 flex flex-col gap-1 border-t border-white/[0.06] bg-[#05070a]/95 px-5 pt-6 backdrop-blur-xl lg:hidden"
          >
            {navLinks.map((link, i) => (
              <motion.button
                key={link.href}
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.08 + i * 0.05, ease: [0.16, 1, 0.3, 1], duration: 0.5 }}
                onClick={() => handleClick(link.href)}
                className={`flex items-center justify-between border-b border-white/[0.06] py-4 text-left text-2xl font-bold tracking-tight ${
                  activeSection === link.href ? "text-primary" : "text-white"
                }`}
              >
                {link.label}
                <ArrowUpRight className="h-5 w-5 opacity-40" />
              </motion.button>
            ))}
            <motion.button
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.45 }}
              onClick={() => handleClick("#contact")}
              className="btn-primary mt-6 h-12 text-sm"
            >
              Let&apos;s Talk <ArrowUpRight className="h-4 w-4" />
            </motion.button>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
