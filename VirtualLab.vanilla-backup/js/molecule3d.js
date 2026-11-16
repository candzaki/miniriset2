/* =========================================================
   molecule3d.js — Model molekul 3D berputar pada <canvas>.
   Proyeksi perspektif murni (tanpa library), responsif,
   menghormati prefers-reduced-motion, bisa diputar kursor.
   ========================================================= */
"use strict";

const Molecule3D = (function () {
  let canvas, ctx, W = 420, H = 300, dpr = 1;
  let raf = null, t0 = 0, mx = 0, my = 0, hover = false;

  // atom: [x, y, z, radius, warna]
  const ATOMS = [
    [0, 0, 0, 0.20, "red"],
    [1.00, 0.00, 0, 0.12, "gold"],
    [0.50, 0.87, 0, 0.12, "gold"],
    [-0.50, 0.87, 0, 0.12, "gold"],
    [-1.00, 0.00, 0, 0.12, "gold"],
    [-0.50, -0.87, 0, 0.12, "gold"],
    [0.50, -0.87, 0, 0.12, "gold"],
    [1.45, 0.55, 0.60, 0.11, "cream"],
    [0.10, 1.45, -0.50, 0.11, "cream"],
    [-1.35, -0.40, 0.55, 0.11, "cream"],
    [0.60, -1.40, 0.40, 0.10, "cream"],
  ];
  const BONDS = [
    [0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 1],
    [1, 7], [2, 8], [4, 9], [6, 10],
  ];
  const PALETTES = {
    light: {
      red: [176, 54, 40], gold: [168, 116, 26], cream: [132, 100, 68],
      bond: "150,106,40", bondBase: 0.34, bondDepth: 0.32
    },
    dark: {
      red: [224, 100, 79], gold: [226, 184, 96], cream: [240, 230, 214],
      bond: "226,184,96", bondBase: 0.15, bondDepth: 0.25
    }
  };

  const reduce = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function resize() {
    if (!canvas) return;
    dpr = window.devicePixelRatio || 1;
    const w = canvas.clientWidth || 420;
    const h = canvas.clientHeight || 300;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    W = w; H = h;
  }

  function draw(now) {
    if (!ctx) return;
    const t = (now - t0) / 1000;
    ctx.clearRect(0, 0, W, H);

    const dark = document.documentElement.dataset.theme === "dark";
    const pal = dark ? PALETTES.dark : PALETTES.light;
    const COL = { red: pal.red, gold: pal.gold, cream: pal.cream };

    const ang = reduce() ? 0.7 : t * 0.55 + mx * 1.6;
    const tilt = 0.52 + my * 0.8;
    const cosA = Math.cos(ang), sinA = Math.sin(ang);
    const cosT = Math.cos(tilt), sinT = Math.sin(tilt);
    const R = Math.min(W, H) * 0.30;
    const focal = 3.4;
    const cx = W / 2, cy = H / 2;

    const proj = ATOMS.map((a) => {
      const x = a[0], y = a[1], z = a[2];
      const x1 = x * cosA - z * sinA;
      const z1 = x * sinA + z * cosA;
      const y1 = y * cosT - z1 * sinT;
      const z2 = y * sinT + z1 * cosT;
      const s = focal / (focal + z2);
      return { x: cx + x1 * s * R, y: cy + y1 * s * R, s, z: z2, r: a[3], c: COL[a[4]] };
    });

    // ikatan (di belakang atom)
    BONDS.forEach(([i, j]) => {
      const p = proj[i], q = proj[j];
      const depth = (p.s + q.s) / 2;
      ctx.strokeStyle = "rgba(" + pal.bond + "," + (pal.bondBase + depth * pal.bondDepth).toFixed(2) + ")";
      ctx.lineWidth = 1 + depth * 2.2;
      ctx.beginPath();
      ctx.moveTo(p.x, p.y);
      ctx.lineTo(q.x, q.y);
      ctx.stroke();
    });

    // atom, dari jauh ke dekat — cakram datar dengan garis tepi
    proj.map((p, i) => ({ p, i })).sort((A, B) => B.p.z - A.p.z).forEach(({ p }) => {
      const rad = Math.max(2, p.r * R * p.s * 1.35);
      const c = p.c;
      ctx.fillStyle = "rgb(" + c[0] + "," + c[1] + "," + c[2] + ")";
      ctx.beginPath();
      ctx.arc(p.x, p.y, rad, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "rgba(" + Math.round(c[0] * 0.55) + "," + Math.round(c[1] * 0.55) + "," + Math.round(c[2] * 0.55) + ",0.9)";
      ctx.lineWidth = 1;
      ctx.stroke();
    });

    raf = requestAnimationFrame(draw);
  }

  function start() {
    canvas = document.getElementById("molecule3d");
    if (!canvas) return;
    ctx = canvas.getContext("2d");
    resize();
    window.addEventListener("resize", resize);
    window.addEventListener("navchange", resize);
    canvas.addEventListener("pointermove", (e) => {
      const r = canvas.getBoundingClientRect();
      mx = (e.clientX - r.left) / r.width - 0.5;
      my = (e.clientY - r.top) / r.height - 0.5;
      hover = true;
    });
    canvas.addEventListener("pointerleave", () => { mx = 0; my = 0; hover = false; });
    t0 = performance.now();
    if (raf) cancelAnimationFrame(raf);
    raf = requestAnimationFrame(draw);
  }

  return { start };
})();
