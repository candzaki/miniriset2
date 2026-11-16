/* Molekul brazilein 3D — pengganti kanvas 2D stylized versi vanilla.

   Koordinatnya bukan karangan: ATOM/IKATAN datang dari rekor PubChem CID 6453902
   (C₁₆H₁₂O₅, 33 atom / 36 ikatan) yang di-vendor di scripts/vendor/ dan
   dijadikan modul TypeScript oleh scripts/parse-brazilein.mjs. Ini keputusan
   sadar yang MEMBEDAKAN diri dari oracle (versi vanilla hanya 11 titik
   stylized), jadi yang dipertahankan identik adalah ukuran kotaknya, bukan
   isinya.

   three.js di-import di dalam effect, bukan di puncak berkas: seluruh section
   ter-mount sejak boot (F-A), sehingga import statis akan menaruh ~350 kB di
   bundel awal yang harus diunduh sebelum beranda muncul — padahal molekul ini
   hanya ada di tab Video. */
import { useEffect, useRef } from "react";
import type * as THREE from "three";
import { ATOM, IKATAN, NAMA, RUMUS } from "@/data/brazilein";
import { useUi } from "@/lib/store";

/* Jari-jari tampil per unsur (Å kovalen diperbesar agar terbaca), dan warna
   CPK yang disesuaikan per tema: karbon nyaris-hitam hilang di latar gelap,
   hidrogen putih hilang di latar terang. */
const UNSUR = {
  C: { r: 0.34, light: 0x3f454b, dark: 0xaab3bb },
  O: { r: 0.32, light: 0xb03628, dark: 0xe0644f },
  H: { r: 0.19, light: 0xe8e2d6, dark: 0xf4efe6 },
} as const;

export function Molecule3D(props: Omit<React.ComponentProps<"canvas">, "ref">) {
  const ref = useRef<HTMLCanvasElement | null>(null);
  const theme = useUi((s) => s.theme);
  /* Adegan dibangun sekali; ganti tema hanya menyentuh warna material.
     Membangun ulang akan meminta konteks WebGL baru pada kanvas yang sama,
     dan sebuah halaman tidak boleh punya lebih dari empat konteks hidup. */
  const pewarna = useRef<((gelap: boolean) => void) | null>(null);

  useEffect(() => {
    pewarna.current?.(theme === "dark");
  }, [theme]);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;

    let mati = false;
    let raf = 0;
    let terlihat = true;
    const bersih: Array<() => void> = [];

    (async () => {
      const T = await import("three");
      const { OrbitControls } = await import("three/addons/controls/OrbitControls.js");
      if (mati) return;

      /* Pusatkan pada baripusat lalu skala supaya molekul mengisi bingkai
         tanpa memotong: 2,2 + jari-jari atom terbesar (0,34) masih di dalam
         setengah tinggi kamera pada jarak 6,4 (tan 22,5° × 6,4 = 2,65). */
      const pusat = ATOM.reduce((a, x) => [a[0] + x.x / ATOM.length, a[1] + x.y / ATOM.length, a[2] + x.z / ATOM.length], [0, 0, 0]);
      let terjauh = 0;
      for (const a of ATOM) terjauh = Math.max(terjauh, Math.hypot(a.x - pusat[0], a.y - pusat[1], a.z - pusat[2]));
      const SKALA = 2.2 / terjauh;
      const posisi = (a: (typeof ATOM)[number]) => new T.Vector3((a.x - pusat[0]) * SKALA, (a.y - pusat[1]) * SKALA, (a.z - pusat[2]) * SKALA);

      const renderer = new T.WebGLRenderer({ canvas, antialias: true, alpha: true });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      const scene = new T.Scene();
      const camera = new T.PerspectiveCamera(45, 1, 0.1, 100);
      camera.position.set(0, 0, 6.4);

      scene.add(new T.HemisphereLight(0xffffff, 0x53301f, 1.05));
      const kunci = new T.DirectionalLight(0xffffff, 1.5);
      kunci.position.set(4.5, 6, 7);
      scene.add(kunci);
      const isi = new T.DirectionalLight(0xffd9b0, 0.5);
      isi.position.set(-5, -3.5, -4);
      scene.add(isi);

      /* Ditanya saat adegan dibangun, bukan dari closure render pertama:
         import three masih berjalan saat pembaca ganti tema. */
      const gelap = useUi.getState().theme === "dark";
      const bola = new T.SphereGeometry(1, 26, 18);
      const silinder = new T.CylinderGeometry(1, 1, 1, 14);
      const bahan: Record<string, THREE.MeshStandardMaterial> = {};
      for (const [el, k] of Object.entries(UNSUR)) {
        bahan[el] = new T.MeshStandardMaterial({
          color: gelap ? k.dark : k.light,
          roughness: 0.42,
          metalness: 0.06,
        });
      }
      const grup = new T.Group();
      scene.add(grup);
      for (const a of ATOM) {
        const m = new T.Mesh(bola, bahan[a.el]);
        m.position.copy(posisi(a));
        m.scale.setScalar(UNSUR[a.el].r);
        grup.add(m);
      }
      const arah = new T.Vector3();
      const tegak = new T.Vector3(0, 1, 0);
      for (const [i, j] of IKATAN) {
        const p = posisi(ATOM[i]);
        const q = posisi(ATOM[j]);
        const m = new T.Mesh(silinder, bahan.C);
        m.position.copy(p).add(q).multiplyScalar(0.5);
        arah.subVectors(q, p);
        const panjang = arah.length();
        m.scale.set(0.075, panjang, 0.075);
        m.quaternion.setFromUnitVectors(tegak, arah.clone().normalize());
        grup.add(m);
      }

      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const controls = new OrbitControls(camera, canvas);
      controls.enableZoom = false;
      controls.enablePan = false;
      controls.rotateSpeed = 0.9;
      controls.autoRotate = !reduce;
      controls.autoRotateSpeed = 0.9;
      /* OrbitControls memasang touch-action:none pada elemennya, yang di
           kanvas selebar ini (section Video, ponsel) berarti pembaca tidak
           bisa menggulir halaman lewat molekul sama sekali. pan-y memulihkan
           gulir vertikal dan tetap menyeret untuk memutar. */
      canvas.style.touchAction = "pan-y";

      const ukur = () => {
        const w = canvas.clientWidth || 420;
        const h = canvas.clientHeight || 280;
        if (w < 2 || h < 2) return;
        renderer.setSize(w, h, false);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
      };
      ukur();

      const gambar = () => renderer.render(scene, camera);
      pewarna.current = (gelap) => {
        for (const [el, k] of Object.entries(UNSUR)) bahan[el].color.setHex(gelap ? k.dark : k.light);
        gambar();
      };
      if (reduce) {
        /* Satu frame diam: pembaca yang meminta pengurangan gerak tetap boleh
           memutar dengan menyeret, tapi tidak ada loop yang berjalan sendiri. */
        grup.rotation.set(0.25, 0.7, 0);
        controls.update();
        gambar();
        controls.addEventListener("change", gambar);
      } else {
        const putar = () => {
          raf = requestAnimationFrame(putar);
          if (!terlihat) return;
          controls.update();
          gambar();
        };
        putar();
      }

      const ro = new ResizeObserver(ukur);
      ro.observe(canvas);
      /* Kanvas di section tak-aktif punya lebar 0 (display:none) dan rAF di
           latar tetap menyedot baterai; berhenti saat tidak terlihat. */
      const io = new IntersectionObserver(([en]) => {
        terlihat = en.isIntersecting;
        if (terlihat && reduce) gambar();
      });
      io.observe(canvas);

      bersih.push(() => {
        io.disconnect();
        ro.disconnect();
        controls.dispose();
        cancelAnimationFrame(raf);
        bola.dispose();
        silinder.dispose();
        for (const m of Object.values(bahan)) m.dispose();
        renderer.dispose();
      });
    })();

    return () => {
      mati = true;
      pewarna.current = null;
      cancelAnimationFrame(raf);
      for (const f of bersih.splice(0)) f();
    };
  }, []);

  return (
    <canvas
      {...props}
      ref={ref}
      role="img"
      aria-label={`Model ruang-isi molekul ${NAMA} (${RUMUS}) — geometri dari PubChem CID 6453902, dapat diputar dengan menyeret`}
    />
  );
}
