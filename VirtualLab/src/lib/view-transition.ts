/* =========================================================
   view-transition.ts — Pembungkus View Transitions API.
   Kelas pada <html> menganimasikan; fallback tetap berfungsi
   di browser tanpa dukungan (Safari lama, Firefox).
   ========================================================= */

type DocWithVT = Document & {
  startViewTransition?: (cb: () => void) => { finished: Promise<void> };
};

export function supportsViewTransition(): boolean {
  return typeof (document as DocWithVT).startViewTransition === "function";
}

/** Jalankan update di dalam sapuan bertopeng kelas tertentu.
    Mengembalikan promise yang tuntas saat animasi selesai (atau segera,
    untuk jalur tanpa animasi) — pemanggil pakai ini untuk melepas kunci,
    bukan menebak durasi dengan setTimeout. */
export function withViewTransition(
  className: string,
  update: () => void,
  fallback?: () => void | Promise<void>,
): Promise<void> {
  const root = document.documentElement;
  const vt = (document as DocWithVT).startViewTransition;

  if (vt) {
    root.classList.add(className);
    const transition = vt.call(document, update);
    return transition.finished.finally(() => {
      root.classList.remove(className);
    });
  }

  /* Fallback ikut dipromise supaya pemanggil tahu kapan selesi. */
  return Promise.resolve(fallback ? fallback() : undefined).then(() => {
    if (!fallback) update();
  });
}

/** Redup–tukar–pulih untuk browser tanpa View Transitions.
    Promise tuntas setelah tampilan pulih. */
export function withDipSwap(update: () => void, dipClass = "lang-swap", ms = 160): Promise<void> {
  const root = document.documentElement;
  root.classList.add(dipClass);
  return new Promise((resolve) => {
    setTimeout(() => {
      update();
      requestAnimationFrame(() => {
        root.classList.remove(dipClass);
        resolve();
      });
    }, ms);
  });
}

/** Sudut sapuan tema dari tombol, sebagai lingkaran penuh. */
export function setThemeOrigin(el: HTMLElement): void {
  const root = document.documentElement;
  const r = el.getBoundingClientRect();
  const x = r.left + r.width / 2;
  const y = r.top + r.height / 2;
  const radius = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));
  root.style.setProperty("--theme-x", x + "px");
  root.style.setProperty("--theme-y", y + "px");
  root.style.setProperty("--theme-r", radius + "px");
}
