#!/usr/bin/env node
/**
 * Extracts the hero video into a scroll-scrubbable WebP frame sequence.
 *
 *   npm run hero:frames                 # uses public/hero/hero.mp4
 *   npm run hero:frames -- path/to.mp4  # custom source
 *
 * Output:
 *   public/hero/frames/desktop/0001.webp …   (~120 frames, 1600px wide)
 *   public/hero/frames/mobile/0001.webp  …   (~60 frames, 800px wide)
 *   public/hero/frames/manifest.json
 */
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import path from "node:path";
import ffmpegPath from "ffmpeg-static";

const root = path.resolve(import.meta.dirname, "..");
const src = path.resolve(process.argv[2] ?? path.join(root, "public/hero/hero.mp4"));
const outRoot = path.join(root, "public/hero/frames");

if (!existsSync(src)) {
  console.error(`✗ Source video not found: ${src}`);
  console.error("  Save your clip as public/hero/hero.mp4 and run again.");
  process.exit(1);
}

/** Read duration + size by parsing ffmpeg's stderr banner. */
function probe(file) {
  let out = "";
  try {
    execFileSync(ffmpegPath, ["-hide_banner", "-i", file], { stdio: "pipe" });
  } catch (e) {
    out = String(e.stderr ?? "");
  }
  const d = out.match(/Duration: (\d+):(\d+):([\d.]+)/);
  const s = out.match(/Video:.*?(\d{2,5})x(\d{2,5})/);
  if (!d || !s) throw new Error("Could not read video metadata:\n" + out);
  return {
    duration: +d[1] * 3600 + +d[2] * 60 + +d[3],
    width: +s[1],
    height: +s[2],
  };
}

const meta = probe(src);
console.log(`→ ${path.basename(src)}: ${meta.width}x${meta.height}, ${meta.duration.toFixed(2)}s`);

const variants = [
  { name: "desktop", frames: 120, width: 1600, quality: 72 },
  { name: "mobile", frames: 60, width: 800, quality: 68 },
];

const manifest = { version: Date.now() };

for (const v of variants) {
  const dir = path.join(outRoot, v.name);
  rmSync(dir, { recursive: true, force: true });
  mkdirSync(dir, { recursive: true });

  const fps = v.frames / meta.duration;
  const width = Math.min(v.width, meta.width - (meta.width % 2)); // never upscale
  execFileSync(
    ffmpegPath,
    [
      "-hide_banner", "-loglevel", "error", "-y",
      "-i", src,
      "-vf", `fps=${fps.toFixed(5)},scale=${width}:-2:flags=lanczos`,
      "-c:v", "libwebp", "-quality", String(v.quality), "-compression_level", "6",
      path.join(dir, "%04d.webp"),
    ],
    { stdio: "inherit" },
  );

  const count = readdirSync(dir).filter((f) => f.endsWith(".webp")).length;
  const height = Math.round((meta.height / meta.width) * width / 2) * 2;
  manifest[v.name] = { count, width, height };
  console.log(`✓ ${v.name}: ${count} frames @ ${width}x${height}`);
}

writeFileSync(path.join(outRoot, "manifest.json"), JSON.stringify(manifest, null, 2));
console.log(`✓ manifest written → public/hero/frames/manifest.json`);
