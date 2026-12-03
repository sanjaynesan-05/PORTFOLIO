import { useRef, useEffect } from "react";

/**
 * Full-screen "letter glitch" background.
 *
 * Performance notes (this runs behind the whole site, so it must be cheap):
 * - Only cells that actually change are redrawn (no full-canvas repaint per frame).
 * - Colour transitions use a precomputed table of fillStyle strings (no per-frame
 *   string building / regex parsing).
 * - Rendering is capped at ~30fps and pauses automatically when the tab is hidden.
 * - Devices with "reduce motion" enabled get a single static frame.
 */

const FONT_SIZE = 16;
const CHAR_W = 10;
const CHAR_H = 20;
const FRAME_MS = 1000 / 30;
const STEPS = 6; // colour transition steps (~200ms at 30fps)
const MAX_DPR = 1.5;

const hexToRgb = (hex) => {
  let h = hex.replace("#", "");
  if (h.length === 3) h = h.split("").map((c) => c + c).join("");
  const n = parseInt(h, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
};

const LetterGlitch = ({
  glitchColors = ["#2b4539", "#61dca3", "#61b3dc"],
  glitchSpeed = 50,
  centerVignette = false,
  outerVignette = true,
  smooth = true,
  characters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ!@#$&*()-_+=/[]{};:<>.,0123456789",
}) => {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    const chars = Array.from(characters);
    const palette = glitchColors.map(hexToRgb);
    const P = palette.length;

    // colorTable[(from * P + to) * (STEPS + 1) + step] -> "rgb(r,g,b)"
    const colorTable = [];
    for (let f = 0; f < P; f++) {
      for (let t = 0; t < P; t++) {
        for (let s = 0; s <= STEPS; s++) {
          const k = s / STEPS;
          const [r1, g1, b1] = palette[f];
          const [r2, g2, b2] = palette[t];
          colorTable.push(
            `rgb(${Math.round(r1 + (r2 - r1) * k)},${Math.round(
              g1 + (g2 - g1) * k
            )},${Math.round(b1 + (b2 - b1) * k)})`
          );
        }
      }
    }
    const colorOf = (from, to, step) =>
      colorTable[(from * P + to) * (STEPS + 1) + step];

    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    let cols = 0;
    let rows = 0;
    let total = 0;
    let charIdx, fromC, toC, step; // typed arrays, one entry per cell
    let active = new Set(); // cells currently transitioning colour
    let rafId = 0;
    let lastFrame = 0;
    let lastGlitch = 0;

    const rand = (n) => (Math.random() * n) | 0;

    const drawCell = (i) => {
      const x = (i % cols) * CHAR_W;
      const y = ((i / cols) | 0) * CHAR_H;
      ctx.clearRect(x, y, CHAR_W, CHAR_H);
      ctx.fillStyle = colorOf(fromC[i], toC[i], step[i]);
      ctx.fillText(chars[charIdx[i]], x, y);
    };

    const setup = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      const { width, height } = parent.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, MAX_DPR);

      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.font = `${FONT_SIZE}px monospace`;
      ctx.textBaseline = "top";

      cols = Math.ceil(width / CHAR_W);
      rows = Math.ceil(height / CHAR_H);
      total = cols * rows;
      charIdx = new Uint8Array(total);
      fromC = new Uint8Array(total);
      toC = new Uint8Array(total);
      step = new Uint8Array(total);
      active = new Set();

      ctx.clearRect(0, 0, width, height);
      for (let i = 0; i < total; i++) {
        charIdx[i] = rand(chars.length);
        const c = rand(P);
        fromC[i] = c;
        toC[i] = c;
        step[i] = STEPS;
        drawCell(i);
      }
    };

    const glitch = () => {
      const count = Math.max(1, Math.floor(total * 0.05));
      for (let n = 0; n < count; n++) {
        const i = rand(total);
        // Start the new transition from the cell's current (settled) colour
        const current = step[i] >= STEPS ? toC[i] : fromC[i];
        charIdx[i] = rand(chars.length);
        fromC[i] = current;
        toC[i] = rand(P);
        if (smooth) {
          step[i] = 0;
          active.add(i);
        } else {
          step[i] = STEPS;
        }
        drawCell(i);
      }
    };

    const loop = (now) => {
      rafId = requestAnimationFrame(loop);
      if (now - lastFrame < FRAME_MS) return;
      lastFrame = now;

      if (now - lastGlitch >= glitchSpeed) {
        lastGlitch = now;
        glitch();
      }

      if (active.size) {
        active.forEach((i) => {
          if (step[i] < STEPS) step[i]++;
          if (step[i] >= STEPS) active.delete(i);
          drawCell(i);
        });
      }
    };

    setup();
    if (!reduceMotion) rafId = requestAnimationFrame(loop);

    let resizeTimer;
    let lastW = window.innerWidth;
    let lastH = window.innerHeight;
    const onResize = () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => {
        // Ignore small height-only changes (mobile URL bar show/hide) to avoid
        // expensive full re-initialisation while scrolling on phones.
        const w = window.innerWidth;
        const h = window.innerHeight;
        if (w === lastW && Math.abs(h - lastH) < 150) return;
        lastW = w;
        lastH = h;
        setup();
      }, 150);
    };
    window.addEventListener("resize", onResize);

    return () => {
      cancelAnimationFrame(rafId);
      clearTimeout(resizeTimer);
      window.removeEventListener("resize", onResize);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [glitchSpeed, smooth, characters, glitchColors.join(",")]);

  return (
    <div className="relative w-full h-full bg-black overflow-hidden">
      <canvas ref={canvasRef} className="block w-full h-full" />
      {outerVignette && (
        <div className="absolute top-0 left-0 w-full h-full pointer-events-none bg-[radial-gradient(circle,_rgba(0,0,0,0)_60%,_rgba(0,0,0,1)_100%)]"></div>
      )}
      {centerVignette && (
        <div className="absolute top-0 left-0 w-full h-full pointer-events-none bg-[radial-gradient(circle,_rgba(0,0,0,0.8)_0%,_rgba(0,0,0,0)_60%)]"></div>
      )}
    </div>
  );
};

export default LetterGlitch;
