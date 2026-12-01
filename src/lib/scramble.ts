const GLYPHS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ#%&*+=<>/\\{}[]01";

/**
 * Renders a "decode" frame of `text` into each element: characters left of
 * the progress front are final, the rest are random glyphs. Drive `progress`
 * (0→1) from a GSAP tween so the effect stays in sync with timeline seeks.
 */
export function renderScramble(els: (HTMLElement | null)[], text: string, progress: number) {
  const settled = Math.floor(text.length * progress);
  let out = "";
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (i < settled || ch === " ") out += ch;
    else out += GLYPHS[(Math.random() * GLYPHS.length) | 0];
  }
  for (const el of els) if (el) el.textContent = out;
}
