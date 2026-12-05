import { useEffect, useRef, useState } from "react";
import type * as THREE from "three";
import { phColor } from "@/lib/indicator-color";

export interface IndicatorLab3DProps {
  ph: number;
  color: string;
  speciesFormula: string;
  wavelength: string;
  lang: "id" | "en";
}

type CamPreset = "iso" | "flask" | "rack" | "meter" | "bottles";

const CAM_PRESETS: Record<CamPreset, { pos: [number, number, number]; target: [number, number, number] }> = {
  iso: { pos: [3.4, 2.75, 5.4], target: [0.05, 0.95, -0.15] },
  flask: { pos: [-0.25, 2.05, 3.05], target: [-0.25, 1.02, 0.45] },
  rack: { pos: [-0.15, 2.15, 2.35], target: [-0.15, 0.96, -1.25] },
  meter: { pos: [2.85, 1.75, 2.65], target: [1.85, 0.72, 0.25] },
  bottles: { pos: [-3.35, 1.85, 2.9], target: [-2.45, 0.65, 0.25] },
};

const REF_PHS = [1, 3, 5, 7, 9, 11, 13] as const;

function makeCanvasTex(T: typeof THREE, w: number, h: number) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const ctx = c.getContext("2d")!;
  const tex = new T.CanvasTexture(c);
  tex.colorSpace = T.SRGBColorSpace;
  return { canvas: c, ctx, tex };
}

function makeEpoxyBenchTexture(T: typeof THREE) {
  const { ctx, tex } = makeCanvasTex(T, 512, 512);
  ctx.fillStyle = "#18211c";
  ctx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 3600; i++) {
    const x = (i * 97) % 512;
    const y = (i * 193) % 512;
    const v = 28 + (i % 26);
    ctx.fillStyle = `rgba(${v + 8}, ${v + 16}, ${v + 12}, 0.22)`;
    ctx.fillRect(x, y, 2, 2);
  }
  tex.wrapS = T.RepeatWrapping;
  tex.wrapT = T.RepeatWrapping;
  tex.repeat.set(3, 2);
  return tex;
}

function makeTileWallTexture(T: typeof THREE) {
  const { ctx, tex } = makeCanvasTex(T, 512, 256);
  ctx.fillStyle = "#1d2a23";
  ctx.fillRect(0, 0, 512, 256);
  ctx.strokeStyle = "rgba(255, 111, 176, 0.08)";
  ctx.lineWidth = 2;
  for (let x = 0; x <= 512; x += 64) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 256);
    ctx.stroke();
  }
  for (let y = 0; y <= 256; y += 64) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(512, y);
    ctx.stroke();
  }
  tex.wrapS = T.RepeatWrapping;
  tex.wrapT = T.RepeatWrapping;
  tex.repeat.set(2, 1);
  return tex;
}

function makeBottleLabelTexture(T: typeof THREE, title: string, sub: string, bandColor: string) {
  const { ctx, tex } = makeCanvasTex(T, 512, 180);
  ctx.fillStyle = "#fffaf0";
  ctx.fillRect(0, 0, 512, 180);
  ctx.fillStyle = bandColor;
  ctx.fillRect(0, 0, 512, 34);
  ctx.fillRect(0, 158, 512, 22);
  ctx.fillStyle = "#1f2937";
  ctx.font = "bold 40px sans-serif";
  ctx.textAlign = "center";
  ctx.fillText(title, 256, 98);
  ctx.fillStyle = "#4b5563";
  ctx.font = "bold 22px monospace";
  ctx.fillText(sub, 256, 136);
  tex.needsUpdate = true;
  return tex;
}

function makeRackLabelTexture(T: typeof THREE) {
  const { ctx, tex } = makeCanvasTex(T, 1024, 96);
  ctx.fillStyle = "#5b3016";
  ctx.fillRect(0, 0, 1024, 96);
  ctx.font = "bold 34px monospace";
  ctx.textAlign = "center";
  REF_PHS.forEach((val, idx) => {
    const x = 90 + idx * 141;
    ctx.fillStyle = phColor(val);
    ctx.fillRect(x - 42, 10, 84, 10);
    ctx.fillStyle = "#fffaf0";
    ctx.fillText(`pH ${val}`, x, 64);
  });
  tex.needsUpdate = true;
  return tex;
}

export function IndicatorLab3D({ ph, color, speciesFormula, wavelength, lang }: IndicatorLab3DProps) {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [preset, setPreset] = useState<CamPreset>("iso");
  const [ready, setReady] = useState(false);

  const liveRef = useRef({ ph, color, speciesFormula, wavelength, dropNonce: 0 });
  const prevPhRef = useRef(ph);
  if (prevPhRef.current !== ph) {
    prevPhRef.current = ph;
    liveRef.current.dropNonce += 1;
  }
  liveRef.current.ph = ph;
  liveRef.current.color = color;
  liveRef.current.speciesFormula = speciesFormula;
  liveRef.current.wavelength = wavelength;

  const moveCameraRef = useRef<((p: CamPreset) => void) | null>(null);

  const selectPreset = (p: CamPreset) => {
    setPreset(p);
    moveCameraRef.current?.(p);
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    const host = hostRef.current;
    if (!canvas || !host) return;

    let disposed = false;
    let rafId = 0;
    let visible = true;
    const cleanups: Array<() => void> = [];

    (async () => {
      const T = await import("three");
      const { OrbitControls } = await import("three/addons/controls/OrbitControls.js");
      const { RoomEnvironment } = await import("three/addons/environments/RoomEnvironment.js");
      if (disposed) return;

      const renderer = new T.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.shadowMap.enabled = true;
      renderer.shadowMap.type = T.PCFSoftShadowMap;
      renderer.toneMapping = T.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.18;

      const scene = new T.Scene();
      scene.fog = new T.FogExp2(0x0c1610, 0.044);

      const pmrem = new T.PMREMGenerator(renderer);
      const envRT = pmrem.fromScene(new RoomEnvironment(), 0.04);
      scene.environment = envRT.texture;
      cleanups.push(() => {
        envRT.dispose();
        pmrem.dispose();
      });

      const camera = new T.PerspectiveCamera(36, 16 / 9, 0.1, 45);
      camera.position.set(...CAM_PRESETS.iso.pos);

      const controls = new OrbitControls(camera, canvas);
      controls.target.set(...CAM_PRESETS.iso.target);
      controls.enableDamping = true;
      controls.dampingFactor = 0.06;
      controls.minDistance = 2.0;
      controls.maxDistance = 10.0;
      controls.maxPolarAngle = Math.PI * 0.482;
      controls.minPolarAngle = 0.14;
      controls.update();

      let camLerp = 0;
      const camFromPos = new T.Vector3();
      const camToPos = new T.Vector3();
      const camFromTarget = new T.Vector3();
      const camToTarget = new T.Vector3();

      moveCameraRef.current = (p: CamPreset) => {
        camFromPos.copy(camera.position);
        camFromTarget.copy(controls.target);
        camToPos.set(...CAM_PRESETS[p].pos);
        camToTarget.set(...CAM_PRESETS[p].target);
        camLerp = 1.0;
      };

      // Lighting
      scene.add(new T.HemisphereLight(0xfffaf0, 0x162b22, 0.76));

      const keyLight = new T.DirectionalLight(0xfff8ec, 1.72);
      keyLight.position.set(4.5, 7.6, 5.0);
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.set(2048, 2048);
      keyLight.shadow.camera.near = 1;
      keyLight.shadow.camera.far = 22;
      keyLight.shadow.camera.left = -5.8;
      keyLight.shadow.camera.right = 5.8;
      keyLight.shadow.camera.top = 5.2;
      keyLight.shadow.camera.bottom = -5.2;
      keyLight.shadow.bias = -0.0003;
      scene.add(keyLight);

      const rimLight = new T.DirectionalLight(0xff6fb0, 0.48);
      rimLight.position.set(-5.2, 4.0, -4.2);
      scene.add(rimLight);

      const sampleGlowLight = new T.PointLight(new T.Color(color), 0.8, 3.4);
      sampleGlowLight.position.set(-0.25, 0.85, 0.45);
      scene.add(sampleGlowLight);

      // Procedural Textures
      const epoxyTex = makeEpoxyBenchTexture(T);
      const tileTex = makeTileWallTexture(T);
      const rackLabelTex = makeRackLabelTexture(T);
      const hclLabelTex = makeBottleLabelTexture(T, "HCl 0.1 M", "ASAM KUAT · pH 1", "#ef4444");
      const naohLabelTex = makeBottleLabelTexture(T, "NaOH 0.1 M", "BASA KUAT · pH 13", "#3b82f6");
      const secangLabelTex = makeBottleLabelTexture(T, "SECANG IND.", "BRAZILEIN 540nm", "#9f1239");
      cleanups.push(() => {
        [epoxyTex, tileTex, rackLabelTex, hclLabelTex, naohLabelTex, secangLabelTex].forEach((tx) => tx.dispose());
      });

      const benchMat = new T.MeshStandardMaterial({ map: epoxyTex, roughness: 0.48, metalness: 0.14 });
      const wallMat = new T.MeshStandardMaterial({ map: tileTex, roughness: 0.65, metalness: 0.08 });
      const woodMat = new T.MeshStandardMaterial({ color: 0x6b3a1e, roughness: 0.62, metalness: 0.06 });
      const porcelainMat = new T.MeshStandardMaterial({ color: 0xfefcf6, roughness: 0.16, metalness: 0.04 });
      const chassisMat = new T.MeshStandardMaterial({ color: 0xf6f1e4, roughness: 0.28, metalness: 0.12 });
      const darkTrimMat = new T.MeshStandardMaterial({ color: 0x221812, roughness: 0.42, metalness: 0.3 });
      const metalMat = new T.MeshStandardMaterial({ color: 0xc2cdd8, roughness: 0.18, metalness: 0.92 });
      const cableMat = new T.MeshStandardMaterial({ color: 0x16191d, roughness: 0.65, metalness: 0.1 });
      const glassMat = new T.MeshPhysicalMaterial({
        color: 0xffffff,
        transparent: true,
        opacity: 0.24,
        roughness: 0.03,
        metalness: 0.03,
        transmission: 0.82,
        ior: 1.47,
        thickness: 0.09,
        envMapIntensity: 1.45,
        depthWrite: false,
      });
      const glassRimMat = new T.MeshPhysicalMaterial({
        color: 0xf2fbf7,
        transparent: true,
        opacity: 0.66,
        roughness: 0.06,
      });

      // 1. Lab Bench + Tiled Rear Wall
      const bench = new T.Mesh(new T.BoxGeometry(11.0, 0.28, 5.2), benchMat);
      bench.position.set(0, -0.14, 0);
      bench.receiveShadow = true;
      scene.add(bench);

      const benchEdge = new T.Mesh(new T.BoxGeometry(11.02, 0.05, 0.08), metalMat);
      benchEdge.position.set(0, -0.02, 2.6);
      scene.add(benchEdge);

      const rearWall = new T.Mesh(new T.BoxGeometry(11.0, 4.3, 0.18), wallMat);
      rearWall.position.set(0, 2.0, -2.45);
      rearWall.receiveShadow = true;
      scene.add(rearWall);

      // 2. Rear 7-Tube Reference pH Wooden Rack (pH 1, 3, 5, 7, 9, 11, 13) with printed labels!
      const rackGroup = new T.Group();
      rackGroup.position.set(-0.15, 0, -1.25);
      scene.add(rackGroup);

      const rackBase = new T.Mesh(new T.BoxGeometry(4.1, 0.14, 0.64), woodMat);
      rackBase.position.y = 0.07;
      rackBase.castShadow = true;
      rackBase.receiveShadow = true;
      rackGroup.add(rackBase);

      // Printed pH 1..13 label strip on front of rack base
      const rackFrontStrip = new T.Mesh(
        new T.PlaneGeometry(3.96, 0.12),
        new T.MeshBasicMaterial({ map: rackLabelTex }),
      );
      rackFrontStrip.position.set(0, 0.07, 0.325);
      rackGroup.add(rackFrontStrip);

      const rackTop = new T.Mesh(new T.BoxGeometry(4.1, 0.08, 0.56), woodMat);
      rackTop.position.y = 0.94;
      rackTop.castShadow = true;
      rackGroup.add(rackTop);

      [-1.92, 1.92].forEach((rx) => {
        const post = new T.Mesh(new T.CylinderGeometry(0.05, 0.05, 0.88, 16), woodMat);
        post.position.set(rx, 0.5, 0);
        post.castShadow = true;
        rackGroup.add(post);
      });

      const refRings: Array<{ phVal: number; mat: THREE.MeshStandardMaterial }> = [];
      REF_PHS.forEach((rph, idx) => {
        const tx = -1.62 + idx * 0.54;
        const tubeCol = new T.Color(phColor(rph));

        const tWall = new T.Mesh(new T.CylinderGeometry(0.14, 0.14, 1.48, 28, 1, true), glassMat);
        tWall.position.set(tx, 0.9, 0);
        rackGroup.add(tWall);

        const tBottom = new T.Mesh(new T.SphereGeometry(0.14, 24, 16, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), glassMat);
        tBottom.position.set(tx, 0.16, 0);
        rackGroup.add(tBottom);

        const tRim = new T.Mesh(new T.TorusGeometry(0.146, 0.015, 10, 28), glassRimMat);
        tRim.rotation.x = Math.PI / 2;
        tRim.position.set(tx, 1.64, 0);
        rackGroup.add(tRim);

        const tLiqMat = new T.MeshPhysicalMaterial({
          color: tubeCol,
          transparent: true,
          opacity: 0.88,
          roughness: 0.08,
          clearcoat: 0.85,
        });
        const tLiq = new T.Mesh(new T.CylinderGeometry(0.122, 0.122, 0.98, 24), tLiqMat);
        tLiq.position.set(tx, 0.65, 0);
        rackGroup.add(tLiq);

        const tLiqBot = new T.Mesh(new T.SphereGeometry(0.122, 20, 14, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), tLiqMat);
        tLiqBot.position.set(tx, 0.16, 0);
        rackGroup.add(tLiqBot);

        // Glowing indicator collar ring on rack top
        const collarMat = new T.MeshStandardMaterial({
          color: tubeCol,
          emissive: tubeCol,
          emissiveIntensity: 0.15,
          roughness: 0.3,
        });
        const collar = new T.Mesh(new T.TorusGeometry(0.172, 0.02, 10, 28), collarMat);
        collar.rotation.x = Math.PI / 2;
        collar.position.set(tx, 0.99, 0);
        rackGroup.add(collar);
        refRings.push({ phVal: rph, mat: collarMat });
      });

      // 3. Hero Conical Erlenmeyer Titration Flask (LatheGeometry) on White Porcelain Base (-0.25, 0, 0.45)
      const flaskGroup = new T.Group();
      flaskGroup.position.set(-0.25, 0, 0.45);
      scene.add(flaskGroup);

      // White porcelain titration plate for crisp chromatic contrast
      const porcelainBase = new T.Mesh(new T.BoxGeometry(1.78, 0.08, 1.62), porcelainMat);
      porcelainBase.position.y = 0.04;
      porcelainBase.castShadow = true;
      porcelainBase.receiveShadow = true;
      flaskGroup.add(porcelainBase);

      const flaskProfile = [
        new T.Vector2(0.0, 0.0),
        new T.Vector2(0.68, 0.0),
        new T.Vector2(0.74, 0.09),
        new T.Vector2(0.32, 1.05),
        new T.Vector2(0.28, 1.46),
        new T.Vector2(0.34, 1.54), // flared neck lip
        new T.Vector2(0.31, 1.55),
        new T.Vector2(0.255, 1.45),
        new T.Vector2(0.295, 1.04),
        new T.Vector2(0.705, 0.1),
        new T.Vector2(0.0, 0.05),
      ];
      const flaskMesh = new T.Mesh(new T.LatheGeometry(flaskProfile, 56), glassMat);
      flaskMesh.position.y = 0.085;
      flaskGroup.add(flaskMesh);

      // Dynamic conical liquid volume inside Erlenmeyer flask
      const liqProfile = [
        new T.Vector2(0.0, 0.0),
        new T.Vector2(0.695, 0.02),
        new T.Vector2(0.46, 0.64),
        new T.Vector2(0.0, 0.64),
      ];
      const sampleLiqMat = new T.MeshPhysicalMaterial({
        color: new T.Color(color),
        transparent: true,
        opacity: 0.89,
        roughness: 0.07,
        clearcoat: 1.0,
        clearcoatRoughness: 0.05,
      });
      const sampleLiq = new T.Mesh(new T.LatheGeometry(liqProfile, 52), sampleLiqMat);
      sampleLiq.position.y = 0.14;
      flaskGroup.add(sampleLiq);

      const meniscusMat = new T.MeshStandardMaterial({
        color: new T.Color(color),
        emissive: new T.Color(color),
        emissiveIntensity: 0.24,
        roughness: 0.08,
        transparent: true,
        opacity: 0.94,
      });
      const meniscus = new T.Mesh(new T.CircleGeometry(0.455, 44), meniscusMat);
      meniscus.rotation.x = -Math.PI / 2;
      meniscus.position.y = 0.785;
      flaskGroup.add(meniscus);

      // Dual concentric impact ripple rings
      const ripple1Mat = new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.0 });
      const ripple1 = new T.Mesh(new T.TorusGeometry(0.11, 0.011, 8, 36), ripple1Mat);
      ripple1.rotation.x = Math.PI / 2;
      ripple1.position.y = 0.792;
      flaskGroup.add(ripple1);

      const ripple2Mat = new T.MeshBasicMaterial({ color: 0xfffaf0, transparent: true, opacity: 0.0 });
      const ripple2 = new T.Mesh(new T.TorusGeometry(0.11, 0.008, 8, 36), ripple2Mat);
      ripple2.rotation.x = Math.PI / 2;
      ripple2.position.y = 0.792;
      flaskGroup.add(ripple2);

      // 18 subtle micro-bubbles inside indicator flask
      const bubMat = new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.35 });
      const bubGeo = new T.SphereGeometry(0.014, 8, 8);
      const microBubbles: Array<{ mesh: THREE.Mesh; x: number; z: number; phase: number; speed: number }> = [];
      for (let i = 0; i < 18; i++) {
        const m = new T.Mesh(bubGeo, bubMat);
        const a = (i / 18) * Math.PI * 2;
        const r = 0.06 + ((i * 29) % 100) / 100 * 0.34;
        flaskGroup.add(m);
        microBubbles.push({ mesh: m, x: Math.cos(a) * r, z: Math.sin(a) * r, phase: i / 18, speed: 0.32 + (i % 4) * 0.1 });
      }

      // 4. Animated Glass Dropper Pipette + PTFE Valve suspended above Erlenmeyer neck
      const pipetteGroup = new T.Group();
      pipetteGroup.position.set(-0.25, 2.48, 0.45);
      scene.add(pipetteGroup);

      const bulb = new T.Mesh(
        new T.SphereGeometry(0.14, 20, 18),
        new T.MeshStandardMaterial({ color: 0xff7a1a, roughness: 0.5 }),
      );
      bulb.scale.set(1, 1.38, 1);
      bulb.position.y = 0.4;
      bulb.castShadow = true;
      pipetteGroup.add(bulb);

      const collarRing = new T.Mesh(new T.CylinderGeometry(0.082, 0.082, 0.09, 18), darkTrimMat);
      collarRing.position.y = 0.2;
      pipetteGroup.add(collarRing);

      const pipTube = new T.Mesh(new T.CylinderGeometry(0.062, 0.052, 0.68, 22), glassRimMat);
      pipTube.position.y = -0.18;
      pipetteGroup.add(pipTube);

      // PTFE stopcock key detail
      const stopcock = new T.Mesh(
        new T.BoxGeometry(0.24, 0.045, 0.045),
        new T.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.35 }),
      );
      stopcock.position.set(0.06, -0.34, 0);
      pipetteGroup.add(stopcock);

      const pipTip = new T.Mesh(new T.CylinderGeometry(0.052, 0.013, 0.28, 18), glassRimMat);
      pipTip.position.y = -0.64;
      pipetteGroup.add(pipTip);

      // Falling reagent droplet
      const dropMat = new T.MeshPhysicalMaterial({
        color: new T.Color(color),
        emissive: new T.Color(color),
        emissiveIntensity: 0.45,
        roughness: 0.04,
        transparent: true,
        opacity: 0.0,
      });
      const droplet = new T.Mesh(new T.SphereGeometry(0.044, 16, 16), dropMat);
      droplet.scale.set(0.84, 1.38, 0.84);
      droplet.position.set(-0.25, 1.72, 0.45);
      scene.add(droplet);

      // 5. Left Bench: Acid/Base Reagent Bottles (HCl 0.1 M, NaOH 0.1 M, Secang Indicator) + Dipping pH Paper Strip
      const makeBottle = (x: number, z: number, capHex: number, liqHex: number, labelTex: THREE.CanvasTexture) => {
        const g = new T.Group();
        g.position.set(x, 0, z);
        const body = new T.Mesh(new T.CylinderGeometry(0.27, 0.27, 0.78, 28), glassMat);
        body.position.y = 0.39;
        g.add(body);
        const neck = new T.Mesh(new T.CylinderGeometry(0.11, 0.22, 0.18, 24), glassMat);
        neck.position.y = 0.87;
        g.add(neck);
        const cap = new T.Mesh(
          new T.CylinderGeometry(0.125, 0.125, 0.16, 20),
          new T.MeshStandardMaterial({ color: capHex, roughness: 0.32 }),
        );
        cap.position.y = 1.02;
        cap.castShadow = true;
        g.add(cap);
        const liq = new T.Mesh(
          new T.CylinderGeometry(0.24, 0.24, 0.56, 24),
          new T.MeshPhysicalMaterial({ color: liqHex, transparent: true, opacity: 0.65, roughness: 0.1 }),
        );
        liq.position.y = 0.3;
        g.add(liq);
        const lbl = new T.Mesh(
          new T.CylinderGeometry(0.274, 0.274, 0.36, 28, 1, true, -0.95, 1.9),
          new T.MeshStandardMaterial({ map: labelTex, roughness: 0.45 }),
        );
        lbl.position.y = 0.4;
        g.add(lbl);
        scene.add(g);
      };

      makeBottle(-2.95, -0.15, 0xef4444, 0xfef2f2, hclLabelTex);
      makeBottle(-2.22, -0.15, 0x3b82f6, 0xeff6ff, naohLabelTex);
      makeBottle(-2.6, 0.62, 0x9f1239, 0x9f1239, secangLabelTex);

      // Dipping pH Paper Strip on stand
      const stripGroup = new T.Group();
      stripGroup.position.set(-1.62, 0, 0.85);
      scene.add(stripGroup);

      const stripBase = new T.Mesh(new T.CylinderGeometry(0.26, 0.3, 0.09, 24), darkTrimMat);
      stripBase.position.y = 0.045;
      stripBase.castShadow = true;
      stripGroup.add(stripBase);

      const stripDry = new T.Mesh(
        new T.BoxGeometry(0.22, 0.56, 0.02),
        new T.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.8 }),
      );
      stripDry.position.set(0, 0.88, 0);
      stripDry.rotation.z = -0.05;
      stripDry.castShadow = true;
      stripGroup.add(stripDry);

      const stripWetMat = new T.MeshStandardMaterial({ color: new T.Color(color), roughness: 0.52 });
      const stripWet = new T.Mesh(new T.BoxGeometry(0.222, 0.5, 0.022), stripWetMat);
      stripWet.position.set(-0.026, 0.36, 0);
      stripWet.rotation.z = -0.05;
      stripWet.castShadow = true;
      stripGroup.add(stripWet);

      // 6. Right Pro-Grade Digital pH Meter (+1.85, 0, 0.25) with Nernst mV OLED & Curved BNC Coaxial Cable!
      const meterGroup = new T.Group();
      meterGroup.position.set(1.85, 0, 0.25);
      scene.add(meterGroup);

      const meterBody = new T.Mesh(new T.BoxGeometry(1.62, 0.46, 1.28), chassisMat);
      meterBody.position.y = 0.23;
      meterBody.castShadow = true;
      meterBody.receiveShadow = true;
      meterGroup.add(meterBody);

      const meterBezel = new T.Mesh(new T.BoxGeometry(1.48, 0.44, 0.46), darkTrimMat);
      meterBezel.position.set(0, 0.46, 0.28);
      meterBezel.rotation.x = -0.48;
      meterBezel.castShadow = true;
      meterGroup.add(meterBezel);

      const phOled = makeCanvasTex(T, 320, 160);
      const phScreen = new T.Mesh(new T.PlaneGeometry(1.32, 0.34), new T.MeshBasicMaterial({ map: phOled.tex }));
      phScreen.position.set(0, 0.495, 0.5);
      phScreen.rotation.x = -0.48;
      meterGroup.add(phScreen);

      // Calibration tactile buttons below OLED
      [
        { x: -0.42, c: 0xffd51f },
        { x: 0.0, c: 0x10b981 },
        { x: 0.42, c: 0xff6fb0 },
      ].forEach(({ x, c }) => {
        const btn = new T.Mesh(
          new T.CylinderGeometry(0.065, 0.07, 0.04, 18),
          new T.MeshStandardMaterial({ color: c, roughness: 0.35 }),
        );
        btn.position.set(x, 0.47, -0.25);
        meterGroup.add(btn);
      });

      // Articulated stainless electrode arm + Glass Combination pH Electrode dipping into Erlenmeyer flask
      const armPost = new T.Mesh(new T.CylinderGeometry(0.03, 0.03, 2.25, 16), metalMat);
      armPost.position.set(-0.74, 1.15, -0.35);
      armPost.castShadow = true;
      meterGroup.add(armPost);

      const armBeam = new T.Mesh(new T.CylinderGeometry(0.022, 0.022, 1.38, 12), metalMat);
      armBeam.rotation.z = Math.PI / 2;
      armBeam.position.set(-1.38, 2.15, -0.02);
      meterGroup.add(armBeam);

      const electrodeBody = new T.Mesh(new T.CylinderGeometry(0.034, 0.03, 1.56, 18), darkTrimMat);
      electrodeBody.position.set(-1.98, 1.4, 0.2);
      meterGroup.add(electrodeBody);

      const electrodeTip = new T.Mesh(new T.SphereGeometry(0.042, 16, 16), glassRimMat);
      electrodeTip.position.set(-1.98, 0.6, 0.2);
      meterGroup.add(electrodeTip);

      // Curved BNC coaxial cable looping from electrode top back to pH meter rear BNC jack
      const bncCurve = new T.CatmullRomCurve3([
        new T.Vector3(-0.13, 2.2, 0.45),
        new T.Vector3(0.35, 2.48, 0.15),
        new T.Vector3(1.1, 2.15, -0.45),
        new T.Vector3(1.65, 1.1, -0.58),
        new T.Vector3(1.85, 0.32, -0.38),
      ]);
      const bncCable = new T.Mesh(new T.TubeGeometry(bncCurve, 36, 0.017, 10, false), cableMat);
      scene.add(bncCable);

      // Live pH-Meter OLED updater (including real Nernst equation mV!)
      let lastKey = "";
      const updatePhOled = (st: typeof liveRef.current) => {
        const key = `${st.ph}|${st.speciesFormula}|${st.wavelength}|${st.color}`;
        if (key === lastKey) return;
        lastKey = key;

        const mv = (7 - st.ph) * 59.16;
        const mvStr = `${mv >= 0 ? "+" : ""}${mv.toFixed(1)} mV`;

        const ctx = phOled.ctx;
        ctx.fillStyle = "#07130d";
        ctx.fillRect(0, 0, 320, 160);
        ctx.fillStyle = st.color;
        ctx.fillRect(0, 0, 14, 160);
        ctx.fillStyle = "#ffd51f";
        ctx.font = "bold 50px monospace";
        ctx.fillText(`pH ${st.ph}.00`, 26, 66);
        ctx.fillStyle = "#38bdf8";
        ctx.font = "bold 24px monospace";
        ctx.fillText(mvStr, 26, 106);
        ctx.fillStyle = "#c9f227";
        ctx.font = "bold 20px monospace";
        ctx.fillText(`${st.speciesFormula} · ${st.wavelength}`, 26, 140);
        phOled.tex.needsUpdate = true;
      };

      const resize = () => {
        const w = Math.max(280, host.clientWidth);
        const h = Math.max(340, host.clientHeight);
        renderer.setSize(w, h, false);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
      };
      resize();
      const ro = new ResizeObserver(resize);
      ro.observe(host);
      cleanups.push(() => ro.disconnect());

      const io = new IntersectionObserver(
        (entries) => {
          visible = entries[0]?.isIntersecting ?? true;
        },
        { threshold: 0.05 },
      );
      io.observe(host);
      cleanups.push(() => io.disconnect());

      const targetCol = new T.Color(color);
      const curCol = new T.Color(color);
      let seenDropNonce = liveRef.current.dropNonce;
      let dropAnim = 0;
      let prevTime = performance.now();

      setReady(true);

      const tick = (now: number) => {
        if (disposed) return;
        rafId = requestAnimationFrame(tick);
        if (!visible) {
          prevTime = now;
          return;
        }
        const dt = Math.min(0.05, (now - prevTime) / 1000);
        prevTime = now;
        const tSec = now * 0.001;
        const st = liveRef.current;

        updatePhOled(st);

        if (camLerp > 0) {
          camLerp = Math.max(0, camLerp - dt * 2.2);
          const e = 1 - camLerp * camLerp * camLerp;
          camera.position.lerpVectors(camFromPos, camToPos, e);
          controls.target.lerpVectors(camFromTarget, camToTarget, e);
        }

        if (st.dropNonce !== seenDropNonce) {
          seenDropNonce = st.dropNonce;
          dropAnim = 0.001;
        }

        targetCol.set(st.color);
        curCol.lerp(targetCol, Math.min(1, dt * 5.2));
        sampleLiqMat.color.copy(curCol);
        meniscusMat.color.copy(curCol);
        meniscusMat.emissive.copy(curCol);
        stripWetMat.color.copy(curCol);
        dropMat.color.copy(curCol);
        dropMat.emissive.copy(curCol);
        sampleGlowLight.color.copy(curCol);

        // Highlight closest reference tube on 7-tube rack
        let nearest = REF_PHS[0] as number;
        let bestDist = 99;
        for (const r of REF_PHS) {
          const d = Math.abs(r - st.ph);
          if (d < bestDist) {
            bestDist = d;
            nearest = r;
          }
        }
        for (const rr of refRings) {
          rr.mat.emissiveIntensity = rr.phVal === nearest ? 1.35 + Math.sin(tSec * 4) * 0.28 : 0.1;
        }

        // Subtle rising micro-bubbles inside flask
        for (const b of microBubbles) {
          b.phase = (b.phase + dt * b.speed) % 1;
          const yPos = 0.16 + b.phase * 0.58;
          const taper = 1 - b.phase * 0.35;
          b.mesh.position.set(b.x * taper, yPos, b.z * taper);
        }

        // Pipette hover + droplet fall + dual expanding surface ripples
        pipetteGroup.position.y = 2.48 + Math.sin(tSec * 2.2) * 0.022;
        if (dropAnim > 0) {
          dropAnim += dt * 1.45;
          if (dropAnim < 0.42) {
            const f = dropAnim / 0.42;
            bulb.scale.set(1 - Math.sin(f * Math.PI) * 0.18, 1.38, 1 - Math.sin(f * Math.PI) * 0.18);
            droplet.position.y = 1.72 - f * f * 0.92;
            dropMat.opacity = 0.96;
            ripple1Mat.opacity = 0;
            ripple2Mat.opacity = 0;
          } else if (dropAnim < 1.0) {
            const rf = (dropAnim - 0.42) / 0.58;
            bulb.scale.set(1, 1.38, 1);
            dropMat.opacity = 0;
            ripple1.scale.setScalar(0.45 + rf * 3.2);
            ripple1Mat.opacity = (1 - rf) * 0.72;
            const rf2 = Math.max(0, rf - 0.18) / 0.82;
            ripple2.scale.setScalar(0.35 + rf2 * 2.5);
            ripple2Mat.opacity = rf > 0.18 ? (1 - rf2) * 0.5 : 0;
          } else {
            dropAnim = 0;
            dropMat.opacity = 0;
            ripple1Mat.opacity = 0;
            ripple2Mat.opacity = 0;
            bulb.scale.set(1, 1.38, 1);
          }
        }

        controls.update();
        renderer.render(scene, camera);
      };

      rafId = requestAnimationFrame(tick);

      cleanups.push(() => {
        cancelAnimationFrame(rafId);
        phOled.tex.dispose();
        controls.dispose();
        renderer.dispose();
      });
    })();

    return () => {
      disposed = true;
      cleanups.forEach((fn) => fn());
    };
  }, []);

  return (
    <div className="lab3d-shell">
      <div className="lab3d-hud-top">
        <div className="lab3d-hud-pills">
          <span className="lab3d-pill accent">
            <strong>pH {ph}</strong>
          </span>
          <span className="lab3d-pill">{speciesFormula}</span>
          <span className="lab3d-pill ok">{wavelength}</span>
        </div>
        <span className="lab3d-hint">
          {lang === "id" ? "Geser pH untuk meneteskan · Seret 1 jari: Putar 360°" : "Slide pH to drip · 1-finger drag: Rotate 360°"}
        </span>
      </div>

      <div ref={hostRef} className="lab3d-viewport">
        <canvas
          ref={canvasRef}
          className="lab3d-canvas"
          aria-label={lang === "id" ? "Simulasi 3D Indikator pH Alami Kayu Secang" : "3D Sappanwood Natural pH Indicator Simulation"}
        />
        {!ready && (
          <div className="lab3d-loading">
            {lang === "id" ? "Memuat laboratorium titrasi indikator pH 3D..." : "Loading 3D pH indicator lab..."}
          </div>
        )}
      </div>

      <div className="lab3d-hud-bottom">
        <div className="lab3d-cam-group" role="group" aria-label={lang === "id" ? "Sudut kamera indikator 3D" : "3D indicator camera angles"}>
          <button type="button" className={"lab3d-cam-btn" + (preset === "iso" ? " active" : "")} onClick={() => selectPreset("iso")}>
            {lang === "id" ? "Isometrik" : "Isometric"}
          </button>
          <button type="button" className={"lab3d-cam-btn" + (preset === "flask" ? " active" : "")} onClick={() => selectPreset("flask")}>
            {lang === "id" ? "Labu & Pipet" : "Flask & Pipette"}
          </button>
          <button type="button" className={"lab3d-cam-btn" + (preset === "rack" ? " active" : "")} onClick={() => selectPreset("rack")}>
            {lang === "id" ? "Rak 7 Tabung pH" : "7-Tube pH Rack"}
          </button>
          <button type="button" className={"lab3d-cam-btn" + (preset === "meter" ? " active" : "")} onClick={() => selectPreset("meter")}>
            {lang === "id" ? "pH-Meter (mV)" : "pH Meter (mV)"}
          </button>
          <button type="button" className={"lab3d-cam-btn" + (preset === "bottles" ? " active" : "")} onClick={() => selectPreset("bottles")}>
            {lang === "id" ? "Botol Asam-Basa" : "Acid-Base Bottles"}
          </button>
        </div>
        <span className="lab3d-legend">
          <i className="lab3d-swatch" style={{ background: color }} aria-hidden="true" />
          <code className="mono">{color}</code>
        </span>
      </div>
    </div>
  );
}
