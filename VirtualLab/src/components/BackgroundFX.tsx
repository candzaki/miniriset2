/* BackgroundFX — "medan sinyal" di belakang shell, bukan di dalam section.

   Sengaja ditulis dengan WebGL2 telanjang, bukan three.js: three dimuat malas
   khusus untuk molekul di tab Video, dan kalau lapisan ini ikut meng-import
   three, 690 kB itu pindah ke bundel awal yang harus diunduh sebelum beranda
   muncul.

   Tiga hal menjaganya tetap menjadi latar, bukan hiasan yang mengganggu:
   amplitudo per tema (0,22 di terang / 0,07 di gelap) sehingga margin bergeser
   kurang lebih sama kuatnya di dua tema sementara kolom teks sama sekali tidak
   (terukur 0,0 pada judul, lead dan label statistik; 5–12 di margin), tidak ada
   markup di dalam section.section (semua gerbang paritas memotret section),
   dan satu frame diam saat prefers-reduced-motion. prefers-contrast:more
   atau perangkat dengan RAM < 4 GB memakai gradien CSS saja — di sana shader
   adalah biaya yang tidak dibayar siapa pun. */
import { useEffect, useRef, useState } from "react";
import { useUi } from "@/lib/store";

const VERTEX = `#version 300 es
in vec2 aPos;
void main() { gl_Position = vec4(aPos, 0.0, 1.0); }`;

/* Interferensi tiga gelombang yang arah dan fasenya bergerak pelan. Pitanya
   dibangun dari sin(), bukan fract(): tepi patah fract + buffer kecil adalah
   sumber speckle yang terlihat sebagai dither di atas area gelap. */
const FRAGMEN = `#version 300 es
precision mediump float;
uniform vec2 uRes;
uniform float uT;
uniform vec3 uInk;
uniform vec3 uGold;
uniform float uAlpha;
out vec4 fragColor;
void main() {
  vec2 p = gl_FragCoord.xy / uRes;
  float asp = uRes.x / uRes.y;
  p.x *= asp;
  float a = uT * 0.02;
  vec2 d1 = vec2(cos(a), sin(a));
  vec2 d2 = vec2(cos(a * 1.7 + 2.3), sin(a * 1.7 + 2.3));
  float f = sin(dot(p * 2.6, d1) + 1.2 * sin(p.y * 1.3 + uT * 0.05))
          + 0.7 * sin(dot(p * 2.0, d2) + 1.1 * cos(p.x * 1.1 - uT * 0.04));
  float band = 0.5 + 0.5 * sin(f * 3.14159);
  /* Topeng berpusat: medannya hidup di margin, nyaris nol di kolom tempat
     teks berada. Ini bukan selera — --muted di atas --bg sudah 4,1:1, dan
     lapisan warna di belakangnya akan menurunkannya lagi. */
  float d = length((p - vec2(0.5 * asp, 0.55)) * vec2(1.0, 1.25));
  float mask = smoothstep(0.5, 1.0, d);
  vec3 col = mix(uInk, uGold, band * 0.7);
  fragColor = vec4(col, pow(band, 2.0) * mask * uAlpha);
}`;

/** Fase tetap untuk mode diam: pita sedang di tengah perjalanannya, bukan
    di titik nol di mana interferensinya masih tumpang tindih. */
const FASE_DIAM = 14;

/* Puncak opasitas medan, di bawah ambang di mana teks mulai terganggu.
   Dua angka, bukan satu: alpha yang sama di atas krem (247) menggeser
   luminansi ~5, di atas arang (20) menggesernya ~31 — gelap menghukum
   nilai yang sama jauh lebih keras. */
const AMPLITUDO = { light: 0.22, dark: 0.07 };

const hexKeRgb = (hex: string): [number, number, number] => {
  const h = hex.trim().replace("#", "");
  const full = h.length === 3 ? h.split("").map((c) => c + c).join("") : h;
  const n = parseInt(full.slice(0, 6), 16);
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
};

function warnaToken() {
  const cs = getComputedStyle(document.documentElement);
  return {
    accent: cs.getPropertyValue("--accent").trim() || "#8f2b22",
    gold: cs.getPropertyValue("--gold").trim() || "#7a5c22",
  };
}

function hematTenaga(): boolean {
  if (window.matchMedia("(prefers-contrast: more)").matches) return true;
  const ram = (navigator as Navigator & { deviceMemory?: number }).deviceMemory;
  return typeof ram === "number" && ram < 4;
}

export function BackgroundFX() {
  const host = useRef<HTMLDivElement | null>(null);
  const theme = useUi((s) => s.theme);
  const [pakaiGL] = useState(() => !hematTenaga() && typeof WebGL2RenderingContext !== "undefined");
  /* Cat ke dalam adegan yang sudah dibangun: ganti tema harus melihat hasil
     yang sama, baik saat loop berjalan maupun saat satu frame diam. */
  const repaint = useRef<(() => void) | null>(null);

  useEffect(() => {
    const el = host.current;
    if (!el) return;
    if (pakaiGL) {
      el.style.background = "";
      return;
    }
    const { accent, gold } = warnaToken();
    /* Tetap 8%/7% untuk dua tema, tidak ikut AMPLITUDO: gradien ini puncak di
       sudut (22% 12%), tempat judul berada, dan jalur ini justru yang dipakai
       saat pengguna minta kontras lebih — di sana menggelapkan teks adalah
       kegagalan, bukan selera. */
    el.style.background =
      `radial-gradient(60% 45% at 22% 12%, ${accent}14, transparent 70%),` +
      `radial-gradient(55% 50% at 88% 68%, ${gold}12, transparent 72%)`;
  }, [theme, pakaiGL]);

  useEffect(() => {
    if (!pakaiGL) return;
    const hostEl = host.current;
    if (!hostEl) return;

    const canvas = document.createElement("canvas");
    canvas.style.cssText = "display:block;width:100%;height:100%";
    hostEl.appendChild(canvas);
    const gl = canvas.getContext("webgl2", {
      alpha: true,
      /* Buffer WebGL ini memang berisi warna yang sudah dikali alpha
         (hasil SRC_ALPHA blending), jadi premultiplied: true adalah kejujuran,
         bukan pilihan. Dengan false Chrome mengalikan sekali lagi saat
         komposit: di latar terang masih terlihat, di latar gelap medannya
         hilang (terukur +1 dari +15 yang seharusnya). */
      premultipliedAlpha: true,
      antialias: false,
      depth: false,
      stencil: false,
      powerPreference: "low-power",
    });
    if (!gl) {
      canvas.remove();
      return;
    }

    const shader = (type: number, src: string) => {
      const s = gl.createShader(type);
      if (!s) return null;
      gl.shaderSource(s, src);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) return null;
      return s;
    };
    const vs = shader(gl.VERTEX_SHADER, VERTEX);
    const fs = shader(gl.FRAGMENT_SHADER, FRAGMEN);
    let program: WebGLProgram | null = null;
    if (vs && fs) {
      program = gl.createProgram();
      if (program) {
        gl.attachShader(program, vs);
        gl.attachShader(program, fs);
        gl.bindAttribLocation(program, 0, "aPos");
        gl.linkProgram(program);
        if (!gl.getProgramParameter(program, gl.LINK_STATUS)) program = null;
      }
    }
    if (vs) gl.deleteShader(vs);
    if (fs) gl.deleteShader(fs);
    if (!program) {
      canvas.remove();
      return;
    }

    const vao = gl.createVertexArray();
    gl.bindVertexArray(vao);
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    /* Satu segitiga yang menutupi viewport — tanpa indeks, tanpa buffer kedua. */
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

    const uT = gl.getUniformLocation(program, "uT");
    const uRes = gl.getUniformLocation(program, "uRes");
    const uInk = gl.getUniformLocation(program, "uInk");
    const uGold = gl.getUniformLocation(program, "uGold");
    const uAlpha = gl.getUniformLocation(program, "uAlpha");
    gl.useProgram(program);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    gl.clearColor(0, 0, 0, 0);

    /* Latar lembut: buffer 0,75× CSS, dibatasi 1400 px lebar. Frekuensi
       medannya rendah, jadi yang hilang hanya presisi sub-piksel. */
    const ukur = () => {
      const w = hostEl.clientWidth || window.innerWidth;
      const h = hostEl.clientHeight || window.innerHeight;
      const skala = Math.min(0.75, 1400 / Math.max(w, 1));
      canvas.width = Math.max(2, Math.round(w * skala));
      canvas.height = Math.max(2, Math.round(h * skala));
      gl.viewport(0, 0, canvas.width, canvas.height);
    };
    ukur();

    const gambar = (tDetik: number) => {
      gl.clear(gl.COLOR_BUFFER_BIT);
      const { accent, gold } = warnaToken();
      const a = hexKeRgb(accent), g = hexKeRgb(gold);
      gl.uniform1f(uT, tDetik);
      gl.uniform2f(uRes, canvas.width, canvas.height);
      gl.uniform3f(uInk, a[0], a[1], a[2]);
      gl.uniform3f(uGold, g[0], g[1], g[2]);
      gl.uniform1f(uAlpha, AMPLITUDO[useUi.getState().theme === "dark" ? "dark" : "light"]);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const t0 = performance.now();
    let batal: (() => void) | null = null;
    if (reduce) {
      gambar(FASE_DIAM);
      repaint.current = () => gambar(FASE_DIAM);
    } else {
      let raf = 0;
      const putar = () => {
        raf = requestAnimationFrame(putar);
        gambar((performance.now() - t0) / 1000);
      };
      putar();
      repaint.current = () => gambar((performance.now() - t0) / 1000);
      batal = () => cancelAnimationFrame(raf);
    }

    const onResize = () => {
      ukur();
      repaint.current?.();
    };
    window.addEventListener("resize", onResize);

    return () => {
      repaint.current = null;
      window.removeEventListener("resize", onResize);
      batal?.();
      gl.bindVertexArray(null);
      gl.deleteBuffer(buf);
      gl.deleteVertexArray(vao);
      gl.deleteProgram(program);
      canvas.remove();
      gl.getExtension("WEBGL_lose_context")?.loseContext();
    };
  }, [pakaiGL]);

  useEffect(() => {
    repaint.current?.();
  }, [theme]);

  return (
    <div
      ref={host}
      className="bg-fx print:hidden"
      aria-hidden="true"
      style={{ position: "fixed", inset: 0, zIndex: -1, pointerEvents: "none" }}
    />
  );
}
