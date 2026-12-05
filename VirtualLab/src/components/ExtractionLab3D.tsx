import { useEffect, useRef, useState } from "react";
import type * as THREE from "three";
import { useUi } from "@/lib/store";

export interface ExtractionLab3DProps {
  temperature: number;
  liquidColor: string;
  phase: "idle" | "running" | "done";
  solvent: string;
  ratio: string;
  absorbance: number | null;
  transmittancePct: number | null;
  lang: "id" | "en";
}

type CamPreset = "iso" | "beaker" | "cuvette" | "scale" | "top";

const CAM_PRESETS: Record<CamPreset, { pos: [number, number, number]; target: [number, number, number] }> = {
  iso: { pos: [3.8, 2.85, 5.8], target: [0.05, 0.92, -0.1] },
  beaker: { pos: [-0.2, 2.05, 3.15], target: [-0.65, 1.08, 0.05] },
  cuvette: { pos: [2.85, 1.55, 2.75], target: [2.05, 0.72, 0.2] },
  scale: { pos: [-3.55, 1.85, 3.05], target: [-2.7, 0.52, 0.55] },
  top: { pos: [0.05, 6.2, 1.5], target: [0.05, 0.6, 0.0] },
};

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
  // Subtle lab epoxy mineral speckles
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
  ctx.strokeStyle = "rgba(201, 242, 39, 0.09)";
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

function makeBeakerScaleTexture(T: typeof THREE) {
  const { ctx, tex } = makeCanvasTex(T, 512, 256);
  ctx.clearRect(0, 0, 512, 256);
  ctx.strokeStyle = "rgba(255,255,255,0.85)";
  ctx.fillStyle = "rgba(255,255,255,0.9)";
  ctx.lineWidth = 3;
  ctx.font = "bold 20px monospace";
  const marks = [
    { y: 205, label: "50 mL", w: 48 },
    { y: 155, label: "100", w: 64 },
    { y: 105, label: "150", w: 48 },
    { y: 55, label: "200 mL", w: 68 },
  ];
  marks.forEach((m) => {
    ctx.beginPath();
    ctx.moveTo(210, m.y);
    ctx.lineTo(210 + m.w, m.y);
    ctx.stroke();
    ctx.fillText(m.label, 286, m.y + 7);
  });
  // Vertical spine
  ctx.beginPath();
  ctx.moveTo(210, 45);
  ctx.lineTo(210, 215);
  ctx.stroke();
  ctx.font = "bold 16px sans-serif";
  ctx.fillStyle = "rgba(255,250,240,0.75)";
  ctx.fillText("BOROSILICATE 3.3", 195, 240);
  tex.needsUpdate = true;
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
  ctx.font = "bold 36px sans-serif";
  ctx.textAlign = "center";
  ctx.fillText(title, 256, 94);
  ctx.fillStyle = "#4b5563";
  ctx.font = "bold 22px monospace";
  ctx.fillText(sub, 256, 134);
  tex.needsUpdate = true;
  return tex;
}

export function ExtractionLab3D(props: ExtractionLab3DProps) {
  const { temperature, liquidColor, phase, solvent, ratio, absorbance, transmittancePct, lang } = props;
  const theme = useUi((s) => s.theme);
  const hostRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [preset, setPreset] = useState<CamPreset>("iso");
  const [ready, setReady] = useState(false);

  const liveRef = useRef({
    temperature,
    liquidColor,
    phase,
    solvent,
    ratio,
    absorbance,
    transmittancePct,
    theme,
  });
  liveRef.current = {
    temperature,
    liquidColor,
    phase,
    solvent,
    ratio,
    absorbance,
    transmittancePct,
    theme,
  };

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
      scene.fog = new T.FogExp2(0x0c1610, 0.045);

      // Studio PBR Environment for ultra-crisp glass & metal reflections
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
      controls.maxDistance = 10.5;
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

      // Studio 3-point + functional instrument lights
      scene.add(new T.HemisphereLight(0xfffaf0, 0x13261a, 0.72));

      const keyLight = new T.DirectionalLight(0xfff8eb, 1.75);
      keyLight.position.set(4.8, 7.8, 5.4);
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.set(2048, 2048);
      keyLight.shadow.camera.near = 1;
      keyLight.shadow.camera.far = 22;
      keyLight.shadow.camera.left = -6.0;
      keyLight.shadow.camera.right = 6.0;
      keyLight.shadow.camera.top = 5.5;
      keyLight.shadow.camera.bottom = -5.5;
      keyLight.shadow.bias = -0.0003;
      scene.add(keyLight);

      const rimLight = new T.DirectionalLight(0xc9f227, 0.5);
      rimLight.position.set(-5.8, 4.2, -4.5);
      scene.add(rimLight);

      const heaterPointLight = new T.PointLight(0xff4d1a, 0.45, 3.8);
      heaterPointLight.position.set(-0.65, 0.62, 0.05);
      scene.add(heaterPointLight);

      const beamPointLight = new T.PointLight(0x22c55e, 0.4, 2.4);
      beamPointLight.position.set(2.05, 0.58, 0.2);
      scene.add(beamPointLight);

      // Shared PBR Materials
      const epoxyTex = makeEpoxyBenchTexture(T);
      const tileTex = makeTileWallTexture(T);
      const beakerScaleTex = makeBeakerScaleTexture(T);
      const waterLabelTex = makeBottleLabelTexture(T, "AQUADES", "H2O · DISTILLED", "#0ea5e9");
      const etohLabelTex = makeBottleLabelTexture(T, "ETANOL 50%", "C2H5OH · BIO-SOLV", "#f59e0b");
      const stockLabel1 = makeBottleLabelTexture(T, "BRAZILIN", "STD C16H14O5", "#9f1239");
      const stockLabel2 = makeBottleLabelTexture(T, "BUFFER pH 7", "CALIBRATION", "#10b981");
      cleanups.push(() => {
        [epoxyTex, tileTex, beakerScaleTex, waterLabelTex, etohLabelTex, stockLabel1, stockLabel2].forEach((tx) => tx.dispose());
      });

      const benchMat = new T.MeshStandardMaterial({ map: epoxyTex, roughness: 0.48, metalness: 0.14 });
      const wallMat = new T.MeshStandardMaterial({ map: tileTex, roughness: 0.65, metalness: 0.08 });
      const chassisMat = new T.MeshStandardMaterial({ color: 0xf6f1e4, roughness: 0.28, metalness: 0.12 });
      const darkTrimMat = new T.MeshStandardMaterial({ color: 0x221812, roughness: 0.42, metalness: 0.32 });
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
        envMapIntensity: 1.3,
      });
      const amberGlassMat = new T.MeshPhysicalMaterial({
        color: 0x92400e,
        transparent: true,
        opacity: 0.72,
        roughness: 0.08,
        metalness: 0.05,
        clearcoat: 0.9,
      });

      // 1. Lab Bench + Tiled Rear Wall + Overhead Reagent Shelf
      const bench = new T.Mesh(new T.BoxGeometry(11.6, 0.28, 5.4), benchMat);
      bench.position.set(0, -0.14, 0);
      bench.receiveShadow = true;
      scene.add(bench);

      // Front chamfered aluminum edge trim
      const benchEdge = new T.Mesh(new T.BoxGeometry(11.62, 0.05, 0.08), metalMat);
      benchEdge.position.set(0, -0.02, 2.7);
      scene.add(benchEdge);

      // Rear laboratory backsplash wall
      const rearWall = new T.Mesh(new T.BoxGeometry(11.6, 4.4, 0.18), wallMat);
      rearWall.position.set(0, 2.05, -2.55);
      rearWall.receiveShadow = true;
      scene.add(rearWall);

      // Stainless reagent shelf mounted on rear wall
      const shelf = new T.Mesh(new T.BoxGeometry(6.2, 0.08, 0.68), metalMat);
      shelf.position.set(0.3, 2.35, -2.15);
      shelf.castShadow = true;
      shelf.receiveShadow = true;
      scene.add(shelf);

      // Stock Amber Reagent Bottles & Graduated Cylinder on shelf
      [
        { x: -1.6, tex: stockLabel1 },
        { x: -0.65, tex: stockLabel2 },
      ].forEach(({ x, tex }) => {
        const g = new T.Group();
        g.position.set(x, 2.39, -2.15);
        const body = new T.Mesh(new T.CylinderGeometry(0.24, 0.24, 0.72, 24), amberGlassMat);
        body.position.y = 0.36;
        body.castShadow = true;
        g.add(body);
        const neck = new T.Mesh(new T.CylinderGeometry(0.1, 0.2, 0.16, 20), amberGlassMat);
        neck.position.y = 0.8;
        g.add(neck);
        const cap = new T.Mesh(new T.CylinderGeometry(0.115, 0.115, 0.14, 20), darkTrimMat);
        cap.position.y = 0.94;
        g.add(cap);
        const lbl = new T.Mesh(
          new T.CylinderGeometry(0.244, 0.244, 0.34, 24, 1, true, -0.9, 1.8),
          new T.MeshStandardMaterial({ map: tex, roughness: 0.5 }),
        );
        lbl.position.y = 0.36;
        g.add(lbl);
        scene.add(g);
      });

      // Tall 100 mL Graduated Cylinder on shelf
      const cylGroup = new T.Group();
      cylGroup.position.set(2.4, 2.39, -2.12);
      const cylBase = new T.Mesh(new T.CylinderGeometry(0.22, 0.25, 0.05, 6), glassRimMat);
      cylBase.position.y = 0.025;
      cylGroup.add(cylBase);
      const cylBody = new T.Mesh(new T.CylinderGeometry(0.11, 0.11, 1.15, 24, 1, true), glassMat);
      cylBody.position.y = 0.62;
      cylGroup.add(cylBody);
      scene.add(cylGroup);

      // 2. Pro-Grade Hotplate Magnetic Stirrer (-0.65, 0, 0.05)
      const hotplateGroup = new T.Group();
      hotplateGroup.position.set(-0.65, 0, 0.05);
      scene.add(hotplateGroup);

      const footGeo = new T.CylinderGeometry(0.1, 0.12, 0.06, 16);
      [[-0.9, 0.03, -0.9], [0.9, 0.03, -0.9], [-0.9, 0.03, 0.9], [0.9, 0.03, 0.9]].forEach(([fx, fy, fz]) => {
        const f = new T.Mesh(footGeo, darkTrimMat);
        f.position.set(fx, fy, fz);
        hotplateGroup.add(f);
      });

      const chassis = new T.Mesh(new T.BoxGeometry(2.14, 0.36, 2.14), chassisMat);
      chassis.position.y = 0.23;
      chassis.castShadow = true;
      chassis.receiveShadow = true;
      hotplateGroup.add(chassis);

      // Side ventilation louvers
      for (let i = 0; i < 4; i++) {
        const slot = new T.Mesh(new T.BoxGeometry(0.02, 0.028, 0.45), darkTrimMat);
        slot.position.set(1.075, 0.15 + i * 0.055, -0.2);
        hotplateGroup.add(slot);
      }

      const fascia = new T.Mesh(new T.BoxGeometry(2.04, 0.24, 0.38), darkTrimMat);
      fascia.position.set(0, 0.17, 1.12);
      fascia.rotation.x = 0.44;
      hotplateGroup.add(fascia);

      // Live Hotplate Backlit LCD
      const hpLcd = makeCanvasTex(T, 320, 96);
      const hpScreen = new T.Mesh(new T.PlaneGeometry(0.82, 0.17), new T.MeshBasicMaterial({ map: hpLcd.tex }));
      hpScreen.position.set(0, 0.22, 1.295);
      hpScreen.rotation.x = -Math.PI / 2 + 1.13;
      hotplateGroup.add(hpScreen);

      const knobMat = new T.MeshStandardMaterial({ color: 0xffd51f, roughness: 0.28, metalness: 0.22 });
      [-0.68, 0.68].forEach((kx) => {
        const dialRing = new T.Mesh(new T.TorusGeometry(0.145, 0.012, 8, 28), metalMat);
        dialRing.rotation.x = 0.44;
        dialRing.position.set(kx, 0.17, 1.28);
        hotplateGroup.add(dialRing);

        const knob = new T.Mesh(new T.CylinderGeometry(0.11, 0.125, 0.12, 24), knobMat);
        knob.rotation.x = Math.PI / 2 + 0.44;
        knob.position.set(kx, 0.18, 1.3);
        hotplateGroup.add(knob);
      });

      const ledMat = new T.MeshStandardMaterial({ color: 0x10b981, emissive: 0x10b981, emissiveIntensity: 1.5 });
      const statusLed = new T.Mesh(new T.SphereGeometry(0.036, 14, 14), ledMat);
      statusLed.position.set(0.47, 0.23, 1.28);
      hotplateGroup.add(statusLed);

      // Ceramic top plate + dual glowing coils
      const topPlate = new T.Mesh(
        new T.CylinderGeometry(0.88, 0.92, 0.08, 48),
        new T.MeshStandardMaterial({ color: 0xebe6da, roughness: 0.22, metalness: 0.08 }),
      );
      topPlate.position.y = 0.44;
      topPlate.receiveShadow = true;
      hotplateGroup.add(topPlate);

      const heatRingMat = new T.MeshStandardMaterial({
        color: 0xff5a1f,
        emissive: 0xff3b00,
        emissiveIntensity: 0.3,
        roughness: 0.32,
      });
      [0.72, 0.46, 0.24].forEach((r, idx) => {
        const ring = new T.Mesh(new T.TorusGeometry(r, 0.022 - idx * 0.004, 12, 48), heatRingMat);
        ring.rotation.x = Math.PI / 2;
        ring.position.y = 0.484;
        hotplateGroup.add(ring);
      });

      // 3. Precision Borosilicate Beaker (LatheGeometry with flared lip + printed scale!)
      const beakerGroup = new T.Group();
      beakerGroup.position.set(-0.65, 0.49, 0.05);
      scene.add(beakerGroup);

      const beakerProfile = [
        new T.Vector2(0.0, 0.0),
        new T.Vector2(0.6, 0.0),
        new T.Vector2(0.64, 0.05),
        new T.Vector2(0.66, 1.52),
        new T.Vector2(0.71, 1.62), // flared pouring rim
        new T.Vector2(0.68, 1.63),
        new T.Vector2(0.635, 1.52),
        new T.Vector2(0.615, 0.07),
        new T.Vector2(0.0, 0.05),
      ];
      const beakerMesh = new T.Mesh(new T.LatheGeometry(beakerProfile, 56), glassMat);
      beakerGroup.add(beakerMesh);

      // Printed enamel graduation scale wrapped on front of beaker
      const scaleMesh = new T.Mesh(
        new T.CylinderGeometry(0.662, 0.646, 1.38, 40, 1, true, -Math.PI * 0.38, Math.PI * 0.76),
        new T.MeshBasicMaterial({ map: beakerScaleTex, transparent: true, depthWrite: false }),
      );
      scaleMesh.position.y = 0.78;
      beakerGroup.add(scaleMesh);

      // Dynamic Secang Liquid Cylinder + Concave Swirling Vortex Meniscus
      const liquidMat = new T.MeshPhysicalMaterial({
        color: new T.Color(liquidColor),
        transparent: true,
        opacity: 0.87,
        roughness: 0.08,
        metalness: 0.02,
        clearcoat: 1.0,
        clearcoatRoughness: 0.05,
      });
      const liquidGeo = new T.CylinderGeometry(0.61, 0.59, 1.0, 48);
      liquidGeo.translate(0, 0.5, 0);
      const liquidMesh = new T.Mesh(liquidGeo, liquidMat);
      liquidMesh.position.y = 0.055;
      liquidMesh.scale.y = 0.66;
      beakerGroup.add(liquidMesh);

      // Concave vortex surface via LatheGeometry
      const vortexPts = [];
      for (let i = 0; i <= 16; i++) {
        const r = (i / 16) * 0.608;
        const y = -0.07 * Math.exp(-r * r * 14); // central vortex dip
        vortexPts.push(new T.Vector2(r, y));
      }
      const meniscusMat = new T.MeshStandardMaterial({
        color: new T.Color(liquidColor),
        emissive: new T.Color(liquidColor),
        emissiveIntensity: 0.22,
        roughness: 0.08,
        transparent: true,
        opacity: 0.94,
        side: T.DoubleSide,
      });
      const meniscus = new T.Mesh(new T.LatheGeometry(vortexPts, 48), meniscusMat);
      meniscus.position.y = 0.715;
      beakerGroup.add(meniscus);

      // PTFE Magnetic Stir Bar
      const stirBar = new T.Mesh(
        new T.CapsuleGeometry(0.044, 0.28, 10, 20),
        new T.MeshStandardMaterial({ color: 0xffffff, roughness: 0.18 }),
      );
      stirBar.rotation.z = Math.PI / 2;
      stirBar.position.y = 0.105;
      beakerGroup.add(stirBar);

      // 28 Swirling Sappanwood Shavings
      const chipMat = new T.MeshStandardMaterial({ color: 0x8a3014, roughness: 0.7 });
      const chipGeo = new T.BoxGeometry(0.105, 0.016, 0.042);
      const chips: Array<{ mesh: THREE.Mesh; angle: number; radius: number; yBase: number; speed: number }> = [];
      for (let i = 0; i < 28; i++) {
        const mesh = new T.Mesh(chipGeo, chipMat);
        const angle = (i / 28) * Math.PI * 2 + (i % 4) * 0.25;
        const radius = 0.14 + (i % 5) * 0.085;
        const yBase = 0.13 + (i % 6) * 0.11;
        mesh.rotation.set(i * 0.5, i * 0.8, i * 0.3);
        beakerGroup.add(mesh);
        chips.push({ mesh, angle, radius, yBase, speed: 0.8 + (i % 4) * 0.28 });
      }

      // 40 Rising Thermal Bubbles
      const bubbleMat = new T.MeshBasicMaterial({ color: 0xfffaf0, transparent: true, opacity: 0.52 });
      const bubbleGeo = new T.SphereGeometry(0.018, 10, 10);
      const bubbles: Array<{ mesh: THREE.Mesh; x: number; z: number; phase: number; speed: number }> = [];
      for (let i = 0; i < 40; i++) {
        const mesh = new T.Mesh(bubbleGeo, bubbleMat);
        const a = (i / 40) * Math.PI * 2;
        const r = 0.06 + ((i * 43) % 100) / 100 * 0.48;
        beakerGroup.add(mesh);
        bubbles.push({
          mesh,
          x: Math.cos(a) * r,
          z: Math.sin(a) * r,
          phase: i / 40,
          speed: 0.4 + (i % 6) * 0.14,
        });
      }

      // 22 Multi-layered Steam Wisps
      const steamMat = new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.18, depthWrite: false });
      const steamGeo = new T.SphereGeometry(0.085, 12, 12);
      const steams: Array<{ mesh: THREE.Mesh; x: number; z: number; phase: number }> = [];
      for (let i = 0; i < 22; i++) {
        const mesh = new T.Mesh(steamGeo, steamMat);
        const a = (i / 22) * Math.PI * 2;
        const r = 0.04 + (i % 5) * 0.085;
        beakerGroup.add(mesh);
        steams.push({ mesh, x: Math.cos(a) * r, z: Math.sin(a) * r, phase: i / 22 });
      }

      // 4. Retort Stand + Digital Thermometer + Curved Sensor Cable (TubeGeometry!)
      const standPole = new T.Mesh(new T.CylinderGeometry(0.032, 0.032, 2.9, 18), metalMat);
      standPole.position.set(-1.95, 1.45, -0.45);
      standPole.castShadow = true;
      scene.add(standPole);

      const standBase = new T.Mesh(new T.BoxGeometry(0.68, 0.08, 0.94), darkTrimMat);
      standBase.position.set(-1.95, 0.04, -0.28);
      standBase.receiveShadow = true;
      scene.add(standBase);

      const clampBoss = new T.Mesh(new T.BoxGeometry(0.15, 0.15, 0.15), darkTrimMat);
      clampBoss.position.set(-1.95, 2.4, -0.45);
      scene.add(clampBoss);

      const clampArm = new T.Mesh(new T.CylinderGeometry(0.022, 0.022, 1.28, 12), metalMat);
      clampArm.rotation.z = Math.PI / 2;
      clampArm.position.set(-1.35, 2.4, -0.32);
      scene.add(clampArm);

      const probe = new T.Mesh(new T.CylinderGeometry(0.018, 0.014, 1.78, 12), metalMat);
      probe.position.set(-0.95, 1.62, -0.15);
      scene.add(probe);

      const thermoHead = new T.Mesh(new T.BoxGeometry(0.5, 0.3, 0.15), darkTrimMat);
      thermoHead.position.set(-0.95, 2.58, -0.15);
      thermoHead.castShadow = true;
      scene.add(thermoHead);

      const thermoLcd = makeCanvasTex(T, 200, 108);
      const thermoScreen = new T.Mesh(new T.PlaneGeometry(0.42, 0.22), new T.MeshBasicMaterial({ map: thermoLcd.tex }));
      thermoScreen.position.set(-0.95, 2.58, -0.07);
      scene.add(thermoScreen);

      // Curved black sensor cable from thermometer back to hotplate rear
      const cableCurve = new T.CatmullRomCurve3([
        new T.Vector3(-0.95, 2.52, -0.22),
        new T.Vector3(-1.35, 2.15, -0.75),
        new T.Vector3(-1.62, 1.25, -0.92),
        new T.Vector3(-1.35, 0.35, -0.95),
        new T.Vector3(-0.9, 0.22, -0.98),
      ]);
      const sensorCable = new T.Mesh(new T.TubeGeometry(cableCurve, 32, 0.016, 10, false), cableMat);
      scene.add(sensorCable);

      // 5. Left Bench: Digital Analytical Scale (2.00 g) + Labeled Solvent Bottle + Petri Dish
      const scaleGroup = new T.Group();
      scaleGroup.position.set(-2.95, 0, 0.55);
      scene.add(scaleGroup);

      const scaleBody = new T.Mesh(new T.BoxGeometry(1.18, 0.2, 1.35), chassisMat);
      scaleBody.position.y = 0.1;
      scaleBody.castShadow = true;
      scaleBody.receiveShadow = true;
      scaleGroup.add(scaleBody);

      const scalePan = new T.Mesh(new T.CylinderGeometry(0.42, 0.42, 0.04, 32), metalMat);
      scalePan.position.set(0, 0.23, -0.12);
      scalePan.castShadow = true;
      scaleGroup.add(scalePan);

      // Weighing boat + 2.00 g sappanwood 40 mesh powder mound
      const boat = new T.Mesh(new T.CylinderGeometry(0.32, 0.26, 0.06, 24), new T.MeshStandardMaterial({ color: 0xffffff, roughness: 0.4 }));
      boat.position.set(0, 0.28, -0.12);
      scaleGroup.add(boat);

      const powderMound = new T.Mesh(
        new T.ConeGeometry(0.24, 0.14, 20),
        new T.MeshStandardMaterial({ color: 0x9a3412, roughness: 0.88 }),
      );
      powderMound.position.set(0, 0.34, -0.12);
      scaleGroup.add(powderMound);

      const scaleLcd = makeCanvasTex(T, 220, 72);
      const sctx = scaleLcd.ctx;
      sctx.fillStyle = "#08140e";
      sctx.fillRect(0, 0, 220, 72);
      sctx.fillStyle = "#c9f227";
      sctx.font = "bold 36px monospace";
      sctx.fillText("2.00 g", 18, 48);
      sctx.fillStyle = "#94a3b8";
      sctx.font = "bold 16px monospace";
      sctx.fillText("40M", 162, 46);
      scaleLcd.tex.needsUpdate = true;

      const scaleScreen = new T.Mesh(new T.PlaneGeometry(0.72, 0.15), new T.MeshBasicMaterial({ map: scaleLcd.tex }));
      scaleScreen.position.set(0, 0.12, 0.68);
      scaleGroup.add(scaleScreen);

      // Labeled Solvent Reagent Bottle behind scale
      const reagentGroup = new T.Group();
      reagentGroup.position.set(-2.95, 0, -0.82);
      scene.add(reagentGroup);

      const bBody = new T.Mesh(new T.CylinderGeometry(0.34, 0.34, 0.94, 32), glassMat);
      bBody.position.y = 0.47;
      reagentGroup.add(bBody);

      const bNeck = new T.Mesh(new T.CylinderGeometry(0.14, 0.28, 0.22, 28), glassMat);
      bNeck.position.y = 1.05;
      reagentGroup.add(bNeck);

      const bottleCapMat = new T.MeshStandardMaterial({ color: 0x0ea5e9, roughness: 0.32 });
      const bCap = new T.Mesh(new T.CylinderGeometry(0.155, 0.155, 0.18, 24), bottleCapMat);
      bCap.position.y = 1.22;
      bCap.castShadow = true;
      reagentGroup.add(bCap);

      const bLiq = new T.Mesh(
        new T.CylinderGeometry(0.305, 0.305, 0.72, 28),
        new T.MeshPhysicalMaterial({ color: 0xe0f2fe, transparent: true, opacity: 0.52, roughness: 0.08 }),
      );
      bLiq.position.y = 0.38;
      reagentGroup.add(bLiq);

      const bottleLabelMat = new T.MeshStandardMaterial({ map: waterLabelTex, roughness: 0.45 });
      const bLabel = new T.Mesh(
        new T.CylinderGeometry(0.345, 0.345, 0.42, 32, 1, true, -0.9, 1.8),
        bottleLabelMat,
      );
      bLabel.position.y = 0.48;
      reagentGroup.add(bLabel);

      // 6. Pro-Grade UV-Vis 540 nm Spectrophotometer Station (+2.05, 0, 0.2) with LIVE OLED Spectrum Curve!
      const uvGroup = new T.Group();
      uvGroup.position.set(2.05, 0, 0.2);
      scene.add(uvGroup);

      const uvBase = new T.Mesh(new T.BoxGeometry(2.2, 0.26, 1.38), darkTrimMat);
      uvBase.position.y = 0.13;
      uvBase.castShadow = true;
      uvBase.receiveShadow = true;
      uvGroup.add(uvBase);

      // Angled front OLED spectrophotometer readout showing LIVE Gaussian spectrum!
      const uvOled = makeCanvasTex(T, 320, 140);
      const uvBezel = new T.Mesh(new T.BoxGeometry(1.42, 0.56, 0.18), darkTrimMat);
      uvBezel.position.set(0, 0.38, 0.76);
      uvBezel.rotation.x = -0.52;
      uvBezel.castShadow = true;
      uvGroup.add(uvBezel);

      const uvScreen = new T.Mesh(new T.PlaneGeometry(1.28, 0.46), new T.MeshBasicMaterial({ map: uvOled.tex }));
      uvScreen.position.set(0, 0.41, 0.845);
      uvScreen.rotation.x = -0.52;
      uvGroup.add(uvScreen);

      const emitter = new T.Mesh(new T.BoxGeometry(0.44, 0.72, 0.64), chassisMat);
      emitter.position.set(-0.78, 0.62, -0.05);
      emitter.castShadow = true;
      uvGroup.add(emitter);

      const detector = new T.Mesh(new T.BoxGeometry(0.44, 0.72, 0.64), chassisMat);
      detector.position.set(0.78, 0.62, -0.05);
      detector.castShadow = true;
      uvGroup.add(detector);

      const lensMat = new T.MeshStandardMaterial({ color: 0x22c55e, emissive: 0x16a34a, emissiveIntensity: 1.0, roughness: 0.12 });
      [-0.555, 0.555].forEach((lx) => {
        const lens = new T.Mesh(new T.CylinderGeometry(0.075, 0.075, 0.03, 24), lensMat);
        lens.rotation.z = Math.PI / 2;
        lens.position.set(lx, 0.62, -0.05);
        uvGroup.add(lens);
      });

      const cuvetteGlass = new T.Mesh(new T.BoxGeometry(0.48, 0.94, 0.48), glassMat);
      cuvetteGlass.position.set(0, 0.73, -0.05);
      uvGroup.add(cuvetteGlass);

      const cuvetteLiquidMat = new T.MeshPhysicalMaterial({
        color: new T.Color(liquidColor),
        transparent: true,
        opacity: 0.88,
        roughness: 0.06,
        clearcoat: 0.9,
      });
      const cuvetteLiquid = new T.Mesh(new T.BoxGeometry(0.42, 0.7, 0.42), cuvetteLiquidMat);
      cuvetteLiquid.position.set(0, 0.61, -0.05);
      uvGroup.add(cuvetteLiquid);

      // Core 540 nm laser + soft outer volumetric halo
      const beamInMat = new T.MeshBasicMaterial({ color: 0x22c55e, transparent: true, opacity: 0.88 });
      const beamIn = new T.Mesh(new T.CylinderGeometry(0.02, 0.02, 0.56, 12), beamInMat);
      beamIn.rotation.z = Math.PI / 2;
      beamIn.position.set(-0.37, 0.62, -0.05);
      uvGroup.add(beamIn);

      const beamInHaloMat = new T.MeshBasicMaterial({ color: 0x4ade80, transparent: true, opacity: 0.24 });
      const beamInHalo = new T.Mesh(new T.CylinderGeometry(0.052, 0.052, 0.56, 12), beamInHaloMat);
      beamInHalo.rotation.z = Math.PI / 2;
      beamInHalo.position.set(-0.37, 0.62, -0.05);
      uvGroup.add(beamInHalo);

      const beamOutMat = new T.MeshBasicMaterial({ color: 0x4ade80, transparent: true, opacity: 0.4 });
      const beamOut = new T.Mesh(new T.CylinderGeometry(0.018, 0.018, 0.56, 12), beamOutMat);
      beamOut.rotation.z = Math.PI / 2;
      beamOut.position.set(0.37, 0.62, -0.05);
      uvGroup.add(beamOut);

      // Live LCD / OLED refresher
      let lastKey = "";
      const updateLcds = (st: typeof liveRef.current) => {
        const key = `${st.temperature}|${st.phase}|${st.solvent}|${st.absorbance?.toFixed(3) ?? "none"}|${st.liquidColor}`;
        if (key === lastKey) return;
        lastKey = key;

        // Hotplate LCD
        const hctx = hpLcd.ctx;
        hctx.fillStyle = "#08140e";
        hctx.fillRect(0, 0, 320, 96);
        hctx.fillStyle = st.phase === "running" ? "#fbbf24" : "#c9f227";
        hctx.font = "bold 38px monospace";
        hctx.fillText(`${st.temperature}.0°C`, 16, 56);
        hctx.fillStyle = "#94a3b8";
        hctx.font = "bold 20px monospace";
        hctx.fillText("150 RPM", 206, 42);
        hctx.fillStyle = st.phase === "running" ? "#f97316" : "#34d399";
        hctx.fillText(st.phase === "running" ? "HEAT ON" : st.phase === "done" ? "LOCKED" : "STANDBY", 206, 72);
        hpLcd.tex.needsUpdate = true;

        // Thermometer LCD
        const tctx = thermoLcd.ctx;
        tctx.fillStyle = "#091810";
        tctx.fillRect(0, 0, 200, 108);
        tctx.fillStyle = "#34d399";
        tctx.font = "bold 42px monospace";
        tctx.fillText(`${st.temperature}.0°C`, 14, 66);
        tctx.fillStyle = "#94a3b8";
        tctx.font = "bold 16px monospace";
        tctx.fillText("PT100 PROBE", 16, 94);
        thermoLcd.tex.needsUpdate = true;

        // UV-Vis OLED with live mini absorption curve!
        const uctx = uvOled.ctx;
        uctx.fillStyle = "#07120c";
        uctx.fillRect(0, 0, 320, 140);
        uctx.fillStyle = "#4ade80";
        uctx.font = "bold 20px monospace";
        uctx.fillText("UV-VIS 540 nm", 14, 28);
        uctx.fillStyle = "#ffd51f";
        uctx.font = "bold 24px monospace";
        uctx.fillText(st.absorbance !== null ? `A = ${st.absorbance.toFixed(3)}` : "STANDBY", 184, 28);
        // Axes
        uctx.strokeStyle = "rgba(255,255,255,0.2)";
        uctx.lineWidth = 1.5;
        uctx.beginPath();
        uctx.moveTo(16, 122);
        uctx.lineTo(304, 122);
        uctx.stroke();
        // Gaussian peak at 540 nm
        const amp = st.absorbance !== null ? Math.min(1, st.absorbance) : 0.45;
        uctx.strokeStyle = st.liquidColor;
        uctx.lineWidth = 3.5;
        uctx.beginPath();
        for (let i = 0; i <= 60; i++) {
          const wl = 400 + (i / 60) * 300;
          const d = (wl - 540) / 48;
          const v = amp * Math.exp(-(d * d));
          const x = 16 + (i / 60) * 288;
          const y = 120 - v * 74;
          if (i === 0) uctx.moveTo(x, y);
          else uctx.lineTo(x, y);
        }
        uctx.stroke();
        uvOled.tex.needsUpdate = true;

        // Dynamic solvent bottle cap + label
        bottleCapMat.color.setHex(st.solvent === "water" ? 0x0ea5e9 : 0xf59e0b);
        bottleLabelMat.map = st.solvent === "water" ? waterLabelTex : etohLabelTex;
        bottleLabelMat.needsUpdate = true;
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

      const targetColor = new T.Color(liquidColor);
      const currentColor = new T.Color(liquidColor);
      let currentFill = 0.66;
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

        updateLcds(st);

        if (camLerp > 0) {
          camLerp = Math.max(0, camLerp - dt * 2.2);
          const e = 1 - camLerp * camLerp * camLerp;
          camera.position.lerpVectors(camFromPos, camToPos, e);
          controls.target.lerpVectors(camFromTarget, camToTarget, e);
        }

        targetColor.set(st.liquidColor);
        currentColor.lerp(targetColor, Math.min(1, dt * 4.5));
        liquidMat.color.copy(currentColor);
        meniscusMat.color.copy(currentColor);
        meniscusMat.emissive.copy(currentColor);
        cuvetteLiquidMat.color.copy(currentColor);

        const desiredFill = st.phase === "done" ? 1.1 : st.phase === "running" ? 0.92 : 0.66;
        currentFill += (desiredFill - currentFill) * Math.min(1, dt * 3.5);
        liquidMesh.scale.y = currentFill;
        meniscus.position.y = 0.055 + currentFill;
        meniscus.scale.y = st.phase === "running" ? 1.65 : st.phase === "done" ? 0.85 : 0.25;
        meniscus.rotation.y += dt * (st.phase === "running" ? 6.5 : 1.5);

        const heatNorm = Math.max(0, Math.min(1, (st.temperature - 40) / 40));
        const activeMult = st.phase === "running" ? 1.55 : st.phase === "done" ? 1.0 : 0.45;
        heatRingMat.emissiveIntensity = (0.3 + heatNorm * 1.6) * activeMult + Math.sin(tSec * 4) * 0.1;
        heaterPointLight.intensity = (0.28 + heatNorm * 1.45) * activeMult;

        if (st.phase === "running") {
          ledMat.color.setHex(0xf59e0b);
          ledMat.emissive.setHex(0xf59e0b);
          ledMat.emissiveIntensity = 1.6 + Math.sin(tSec * 8) * 0.5;
        } else if (st.phase === "done") {
          ledMat.color.setHex(0x10b981);
          ledMat.emissive.setHex(0x10b981);
          ledMat.emissiveIntensity = 1.4;
        } else {
          ledMat.color.setHex(0x64748b);
          ledMat.emissive.setHex(0x64748b);
          ledMat.emissiveIntensity = 0.4;
        }

        const stirSpeed = st.phase === "running" ? 15.0 : st.phase === "done" ? 5.5 : 1.6;
        stirBar.rotation.y += dt * stirSpeed;

        for (const c of chips) {
          c.angle += dt * (stirSpeed * 0.16) * c.speed;
          const swirlLift = st.phase === "running" ? 0.18 : st.phase === "done" ? 0.08 : 0.0;
          const yPos = Math.min(currentFill - 0.08, c.yBase + swirlLift + Math.sin(tSec * 2.4 + c.angle) * 0.04);
          c.mesh.position.set(Math.cos(c.angle) * c.radius, Math.max(0.11, yPos), Math.sin(c.angle) * c.radius);
          c.mesh.rotation.y = -c.angle;
        }

        const bubbleSpeed = (0.44 + heatNorm * 1.5) * (st.phase === "running" ? 1.7 : 0.72);
        bubbleMat.opacity = st.phase === "idle" ? 0.14 : 0.32 + heatNorm * 0.48;
        for (const b of bubbles) {
          b.phase = (b.phase + dt * b.speed * bubbleSpeed) % 1;
          const yPos = 0.1 + b.phase * Math.max(0.2, currentFill - 0.12);
          b.mesh.position.set(b.x + Math.sin(tSec * 3.2 + b.phase * 6) * 0.02, yPos, b.z);
          b.mesh.scale.setScalar(0.5 + b.phase * 0.85);
        }

        const steamOpacity = st.phase === "idle" ? 0.04 : (0.08 + heatNorm * 0.24) * (st.phase === "running" ? 1.35 : 0.85);
        steamMat.opacity = steamOpacity;
        for (const s of steams) {
          s.phase = (s.phase + dt * (0.28 + heatNorm * 0.36)) % 1;
          const yPos = 1.64 + s.phase * 1.2;
          s.mesh.position.set(
            s.x * (1 + s.phase * 1.5) + Math.sin(tSec * 1.6 + s.phase * 5) * 0.06,
            yPos,
            s.z * (1 + s.phase * 1.5),
          );
          s.mesh.scale.setScalar(0.55 + s.phase * 1.4);
        }

        const beamActive = st.phase === "running" || st.phase === "done";
        beamInMat.opacity = beamActive ? 0.84 + Math.sin(tSec * 6) * 0.12 : 0.18;
        beamInHaloMat.opacity = beamActive ? 0.24 + Math.sin(tSec * 6) * 0.06 : 0.04;
        const tFrac = st.transmittancePct != null ? Math.max(0.08, Math.min(1, st.transmittancePct / 100)) : 0.35;
        beamOutMat.opacity = beamActive ? 0.18 + tFrac * 0.72 : 0.08;
        beamPointLight.intensity = beamActive ? 0.5 : 0.1;

        controls.update();
        renderer.render(scene, camera);
      };

      rafId = requestAnimationFrame(tick);

      cleanups.push(() => {
        cancelAnimationFrame(rafId);
        hpLcd.tex.dispose();
        thermoLcd.tex.dispose();
        uvOled.tex.dispose();
        scaleLcd.tex.dispose();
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
            <strong>{temperature} °C</strong>
          </span>
          <span className="lab3d-pill">
            {solvent === "water" ? (lang === "id" ? "Akuades H₂O" : "Distilled H₂O") : "Etanol 50%"} · {ratio}
          </span>
          {absorbance !== null && (
            <span className="lab3d-pill ok">
              A₅₄₀ = {absorbance.toFixed(3)}
            </span>
          )}
        </div>
        <span className="lab3d-hint">
          {lang === "id" ? "Seret 1 jari: Putar 360° · Cubit/Scroll: Zoom" : "1-finger drag: Rotate 360° · Pinch/Scroll: Zoom"}
        </span>
      </div>

      <div ref={hostRef} className="lab3d-viewport">
        <canvas
          ref={canvasRef}
          className="lab3d-canvas"
          aria-label={lang === "id" ? "Simulasi 3D Ekstraksi Kayu Secang dan Kuvet UV-Vis" : "3D Sappanwood Extraction & UV-Vis Cuvette Simulation"}
        />
        {!ready && (
          <div className="lab3d-loading">
            {lang === "id" ? "Memuat laboratorium ekstraksi 3D..." : "Loading 3D extraction lab..."}
          </div>
        )}
      </div>

      <div className="lab3d-hud-bottom">
        <div className="lab3d-cam-group" role="group" aria-label={lang === "id" ? "Sudut kamera 3D" : "3D camera angles"}>
          <button type="button" className={"lab3d-cam-btn" + (preset === "iso" ? " active" : "")} onClick={() => selectPreset("iso")}>
            {lang === "id" ? "Isometrik" : "Isometric"}
          </button>
          <button type="button" className={"lab3d-cam-btn" + (preset === "beaker" ? " active" : "")} onClick={() => selectPreset("beaker")}>
            {lang === "id" ? "Fokus Beker" : "Beaker Focus"}
          </button>
          <button type="button" className={"lab3d-cam-btn" + (preset === "cuvette" ? " active" : "")} onClick={() => selectPreset("cuvette")}>
            {lang === "id" ? "Spektro UV-Vis" : "UV-Vis Spec"}
          </button>
          <button type="button" className={"lab3d-cam-btn" + (preset === "scale" ? " active" : "")} onClick={() => selectPreset("scale")}>
            {lang === "id" ? "Timbangan & Reagen" : "Scale & Reagent"}
          </button>
          <button type="button" className={"lab3d-cam-btn" + (preset === "top" ? " active" : "")} onClick={() => selectPreset("top")}>
            {lang === "id" ? "Tampak Atas" : "Top View"}
          </button>
        </div>
        <span className="lab3d-legend">
          <i className="lab3d-swatch" style={{ background: liquidColor }} aria-hidden="true" />
          <code className="mono">{liquidColor}</code>
        </span>
      </div>
    </div>
  );
}
