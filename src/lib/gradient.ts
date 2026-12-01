/** Teal → cyan → blue brand gradient, sampled per letter so it survives per-char 3D transforms. */
export const GRADIENT_STOPS = [
  [45, 212, 191],
  [34, 211, 238],
  [59, 130, 246],
] as const;

export function gradientAt(t: number) {
  const seg = t < 0.5 ? 0 : 1;
  const lt = t < 0.5 ? t / 0.5 : (t - 0.5) / 0.5;
  const a = GRADIENT_STOPS[seg];
  const b = GRADIENT_STOPS[seg + 1];
  const c = a.map((v, i) => Math.round(v + (b[i] - v) * lt));
  return `rgb(${c.join(",")})`;
}
