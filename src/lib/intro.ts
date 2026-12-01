/**
 * Coordination between the full-screen <IntroSequence /> splash and the
 * rest of the page (e.g. the Hero's own entrance animation).
 */
export const INTRO_DONE_EVENT = "intro:done";

type IntroWindow = Window & { __introDone?: boolean };

export function markIntroDone() {
  (window as IntroWindow).__introDone = true;
  window.dispatchEvent(new Event(INTRO_DONE_EVENT));
}

/** Runs `cb` once the intro has finished (immediately if it already has). Returns a cleanup. */
export function onIntroDone(cb: () => void) {
  if ((window as IntroWindow).__introDone) {
    cb();
    return () => {};
  }
  const handler = () => cb();
  window.addEventListener(INTRO_DONE_EVENT, handler, { once: true });
  return () => window.removeEventListener(INTRO_DONE_EVENT, handler);
}
