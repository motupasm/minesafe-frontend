import { Suspense, useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { MapControls, useGLTF } from "@react-three/drei";
import {
  DataTexture,
  DoubleSide,
  MeshStandardMaterial,
  PerspectiveCamera,
  RepeatWrapping,
  RGBAFormat,
  SRGBColorSpace,
  UnsignedByteType,
  type Mesh,
  type PointLight,
} from "three";
import type { MapControls as MapControlsImpl } from "three-stdlib";
import { LEVELS, type LevelId } from "@/mine/levels";
import * as L1 from "@/mine/prototype/layout";
import * as L2 from "@/mine/prototype/layout-l2";
import * as L3 from "@/mine/prototype/layout-l3";
import { useMapUi } from "@/monitoring/store";
import { PrototypeFeatures } from "./prototype-features";
import { useProtoView, type ProtoView } from "./view-store";
import { useTheme } from "@/components/theme-provider";

function createRockTextureMaps() {
  const size = 256;
  const albedo = new Uint8Array(size * size * 4);
  const roughness = new Uint8Array(size * size * 4);

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const u = (Math.PI * 2 * x) / size;
      const v = (Math.PI * 2 * y) / size;
      const bedding = Math.sin(5 * v + 1.25 * Math.sin(2 * u));
      const broad = Math.sin(2 * u + 0.65 * Math.sin(v)) * Math.cos(3 * v);
      const mottling = Math.sin(13 * u + 7 * v) * 0.34 + Math.cos(17 * u - 11 * v) * 0.2;
      const fracture = Math.pow(
        Math.max(0, Math.sin(11 * u + 1.8 * Math.sin(3 * v)) * Math.sin(13 * v)),
        16,
      );
      const value = Math.max(
        0,
        Math.min(1, 0.48 + bedding * 0.075 + broad * 0.09 + mottling * 0.045 - fracture * 0.2),
      );
      const i = (y * size + x) * 4;

      albedo[i] = Math.round(92 + value * 92);
      albedo[i + 1] = Math.round(88 + value * 91);
      albedo[i + 2] = Math.round(82 + value * 90);
      albedo[i + 3] = 255;

      const rough = Math.round(185 + (1 - value) * 48 + fracture * 18);
      roughness[i] = rough;
      roughness[i + 1] = rough;
      roughness[i + 2] = rough;
      roughness[i + 3] = 255;
    }
  }

  const colorMap = new DataTexture(albedo, size, size, RGBAFormat, UnsignedByteType);
  colorMap.wrapS = RepeatWrapping;
  colorMap.wrapT = RepeatWrapping;
  colorMap.colorSpace = SRGBColorSpace;
  colorMap.needsUpdate = true;

  const roughnessMap = new DataTexture(roughness, size, size, RGBAFormat, UnsignedByteType);
  roughnessMap.wrapS = RepeatWrapping;
  roughnessMap.wrapT = RepeatWrapping;
  roughnessMap.needsUpdate = true;

  return { colorMap, roughnessMap };
}

function Rock({ levelId }: { levelId: LevelId }) {
  const viewportWidth = useThree((state) => state.size.width);
  const isMobile = viewportWidth < 768;

  const modelPath = isMobile
    ? levelId === "L1"
      ? "/mine/prototype-mobile.glb"
      : `/mine/prototype-${levelId.toLowerCase()}-mobile.glb`
    : levelId === "L1"
      ? "/mine/prototype.glb"
      : `/mine/prototype-${levelId.toLowerCase()}.glb`;

  const { scene } = useGLTF(modelPath);
  const textures = useMemo(createRockTextureMaps, []);

  const model = useMemo(() => {
    const clone = scene.clone(true);

    clone.traverse((object) => {
      if (!(object as Mesh).isMesh) return;

      const mesh = object as Mesh;
      mesh.material = new MeshStandardMaterial({
        color: "#c9c3b8",
        map: textures.colorMap,
        roughnessMap: textures.roughnessMap,
        roughness: 0.96,
        metalness: 0.015,
        bumpMap: textures.roughnessMap,
        bumpScale: 0.065,
        side: DoubleSide,
      });

      mesh.castShadow = false;
      mesh.receiveShadow = false;
    });

    return clone;
  }, [scene, textures]);

  const inside = useProtoView((s) => s.view !== "overview");
  const visible = useMapUi((s) => s.layers.tunnels);
  const invalidate = useThree((s) => s.invalidate);

  const cutaway = model.getObjectByName("cutaway");
  const enclosed = model.getObjectByName("enclosed");

  if (cutaway) cutaway.visible = visible && !inside;
  if (enclosed) enclosed.visible = visible && inside;

  useEffect(() => invalidate(), [inside, visible, invalidate]);

  return <primitive object={model} />;
}

/** Shared shaft infrastructure joins the three horizons. */
function ShaftInfrastructure() {
  const layers = useMapUi((s) => s.layers);

  if (!layers.shafts) return null;

  const shaftX = 14;
  const shaftZ = -9.5;
  const top = 2.8;
  const bottom = -60;
  const height = top - bottom;
  const centreY = (top + bottom) / 2;

  return (
    <group position={[shaftX, 0, shaftZ]}>
      <mesh position={[0, centreY, 0]}>
        <cylinderGeometry args={[2.66, 2.66, height, 32, 1, true]} />
        <meshStandardMaterial color="#758187" metalness={0.62} roughness={0.52} side={DoubleSide} />
      </mesh>

      {[-1.72, 1.72].map((x) => (
        <mesh key={x} position={[x, centreY, 0]}>
          <boxGeometry args={[0.16, height, 0.16]} />
          <meshStandardMaterial color="#a2adb0" metalness={0.78} roughness={0.38} />
        </mesh>
      ))}

      <mesh position={[0.85, centreY, -0.8]}>
        <cylinderGeometry args={[0.075, 0.075, height, 8]} />
        <meshStandardMaterial color="#292f32" metalness={0.32} roughness={0.7} />
      </mesh>

      <group position={[0, -14.5, 0]}>
        <mesh>
          <boxGeometry args={[2.35, 2.4, 2.15]} />
          <meshStandardMaterial color="#3f4b50" metalness={0.72} roughness={0.48} wireframe />
        </mesh>

        <mesh position={[0, -1.18, 0]}>
          <boxGeometry args={[2.55, 0.16, 2.35]} />
          <meshStandardMaterial color="#7f8b8e" metalness={0.72} roughness={0.45} />
        </mesh>

        {[-1, 1].map((x) => (
          <mesh key={x} position={[x * 1.02, 0, 0]}>
            <boxGeometry args={[0.12, 2.5, 0.12]} />
            <meshStandardMaterial color="#aab4b6" metalness={0.78} roughness={0.4} />
          </mesh>
        ))}
      </group>

      {[0, -14.5, -29].map((y) => (
        <group key={y} position={[0, y, 0]}>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[2.92, 0.13, 8, 40]} />
            <meshStandardMaterial color="#c1a35e" metalness={0.68} roughness={0.42} />
          </mesh>

          {[-1, 1].map((side) => (
            <group key={side} position={[side * 3.15, 0.5, 0]}>
              <mesh>
                <boxGeometry args={[1.05, 0.12, 3.4]} />
                <meshStandardMaterial color="#59666a" metalness={0.65} roughness={0.55} />
              </mesh>

              <mesh position={[0, 0.58, -1.45]}>
                <boxGeometry args={[1.05, 1.05, 0.08]} />
                <meshStandardMaterial color="#a1abad" metalness={0.72} roughness={0.42} />
              </mesh>

              <mesh position={[0, 0.58, 1.45]}>
                <boxGeometry args={[1.05, 1.05, 0.08]} />
                <meshStandardMaterial color="#a1abad" metalness={0.72} roughness={0.42} />
              </mesh>

              <mesh position={[0, 1.05, 0]}>
                <boxGeometry args={[1.05, 0.08, 3]} />
                <meshStandardMaterial color="#a1abad" metalness={0.72} roughness={0.42} />
              </mesh>
            </group>
          ))}
        </group>
      ))}
    </group>
  );
}

function CameraRig() {
  const view = useProtoView((s) => s.view);
  const setView = useProtoView((s) => s.setView);

  const cameraView = useMapUi((s) => s.cameraView);
  const levelId = useMapUi((s) => s.levelId);
  const showAllLevels = useMapUi((s) => s.showAllLevels);
  const resetVersion = useMapUi((s) => s.resetViewVersion);

  const controls = useRef<MapControlsImpl>(null);
  const lamp = useRef<PointLight>(null);

  const camera = useThree((s) => s.camera);
  const invalidate = useThree((s) => s.invalidate);
  const domElement = useThree((s) => s.gl.domElement);
  const size = useThree((s) => s.size);

  const portrait = size.width < size.height;

  const previous = useRef({
    cameraView,
    resetVersion,
    levelId,
    showAllLevels,
  });

  useEffect(() => {
    const last = previous.current;

    if (
      last.cameraView !== cameraView ||
      last.resetVersion !== resetVersion ||
      last.levelId !== levelId ||
      last.showAllLevels !== showAllLevels
    ) {
      setView("overview");
    }

    if (last.levelId !== levelId) {
      useMapUi.getState().selectFeature(null);
    }

    previous.current = {
      cameraView,
      resetVersion,
      levelId,
      showAllLevels,
    };
  }, [cameraView, resetVersion, levelId, showAllLevels, setView]);

  useEffect(() => {
    const c = controls.current;
    if (!c) return;

    c.minAzimuthAngle = -Infinity;
    c.maxAzimuthAngle = Infinity;
    c.minPolarAngle = 0;
    c.maxPolarAngle = Math.PI;
    c.minDistance = 0;
    c.maxDistance = Infinity;

    if (camera instanceof PerspectiveCamera) {
      camera.fov = view === "overview" ? (portrait ? 58 : 50) : portrait ? 72 : 66;

      camera.updateProjectionMatrix();
    }

    if (view === "overview") {
      if (showAllLevels) {
        c.target.set(0, -14.5, 4);

        camera.position.set(portrait ? 76 : 58, portrait ? 72 : 58, portrait ? 100 : 78);
      } else {
        c.target.set(-2, 0, 4);

        if (cameraView === "top") {
          camera.position.set(-2, portrait ? 82 : 66, 10);
        } else {
          camera.position.set(portrait ? 52 : 58, portrait ? 52 : 58, portrait ? 70 : 78);
        }
      }

      c.enablePan = true;
      c.minDistance = 8;
      c.maxDistance = showAllLevels ? 175 : 120;
      c.minPolarAngle = 0.1;
      c.maxPolarAngle = 1.48;
      c.update();
    } else {
      const activeLayout = levelId === "L1" ? L1 : levelId === "L2" ? L2 : L3;

      const { position, target } = activeLayout.VIEWPOINTS[view];

      c.target.set(...target);
      camera.position.set(...position);
      c.update();

      const azimuth = c.getAzimuthalAngle();

      c.enablePan = false;
      c.minDistance = 1.5;
      c.maxDistance = camera.position.distanceTo(c.target);
      c.minPolarAngle = 1.3;
      c.maxPolarAngle = 1.8;
      c.minAzimuthAngle = azimuth - 0.4;
      c.maxAzimuthAngle = azimuth + 0.4;
      c.update();
    }

    invalidate();
  }, [
    view,
    cameraView,
    resetVersion,
    levelId,
    showAllLevels,
    camera,
    invalidate,
    portrait,
    size.width,
    size.height,
  ]);

  // Shift + mouse wheel moves vertically through the stacked mine.
  useEffect(() => {
    const onWheel = (event: WheelEvent) => {
      if (!showAllLevels || !event.shiftKey || !controls.current) return;

      event.preventDefault();
      event.stopImmediatePropagation();

      const delta = Math.max(-5, Math.min(5, event.deltaY * 0.035));
      const c = controls.current;
      const nextY = Math.max(-34, Math.min(4, c.target.y - delta));
      const movement = nextY - c.target.y;

      c.target.y = nextY;
      camera.position.y += movement;

      c.update();
      invalidate();
    };

    domElement.addEventListener("wheel", onWheel, {
      passive: false,
      capture: true,
    });

    return () => domElement.removeEventListener("wheel", onWheel, true);
  }, [domElement, showAllLevels, camera, invalidate]);

  useFrame(() => lamp.current?.position.copy(camera.position));

  return (
    <>
      <pointLight
        ref={lamp}
        intensity={view === "overview" ? 10 : 22}
        distance={view === "overview" ? 100 : 28}
        color="#fff1dc"
      />
      <MapControls
        ref={controls}
        makeDefault
        enableDamping
        dampingFactor={0.08}
        screenSpacePanning
      />
    </>
  );
}

function Lighting() {
  const inside = useProtoView((s) => s.view !== "overview");
  const { resolvedTheme } = useTheme();
  const lightMode = resolvedTheme === "light";

  const background = lightMode ? "#252a27" : "#111719";
  const fogColor = lightMode ? "#292d29" : "#0b0d0f";

  return (
    <>
      <color attach="background" args={[background]} />

      {inside && <fog attach="fog" args={[fogColor, lightMode ? 20 : 14, lightMode ? 75 : 55]} />}

      <ambientLight
        intensity={inside ? (lightMode ? 0.48 : 0.24) : lightMode ? 1.05 : 0.7}
        color={lightMode ? "#fff4df" : "#ffffff"}
      />

      <hemisphereLight
        args={[
          lightMode ? "#f3eee0" : "#e2e8e9",
          lightMode ? "#51483a" : "#39332b",
          inside ? (lightMode ? 0.75 : 0.45) : lightMode ? 1.5 : 1.05,
        ]}
      />

      <directionalLight
        position={[25, 40, -10]}
        intensity={inside ? (lightMode ? 0.5 : 0.25) : lightMode ? 2.3 : 1.65}
        color={lightMode ? "#fff0d5" : "#e3e5df"}
      />
    </>
  );
}

function Measure() {
  const measuring = useProtoView((s) => s.measuring);
  const finish = useProtoView((s) => s.finishMeasure);
  const invalidate = useThree((s) => s.invalidate);
  const run = useRef({ start: 0, frames: 0 });

  useEffect(() => {
    if (measuring) {
      run.current = { start: 0, frames: 0 };
      invalidate();
    }
  }, [measuring, invalidate]);

  useFrame(({ gl }) => {
    if (!measuring) return;

    const now = performance.now();

    if (!run.current.start) run.current.start = now;
    else run.current.frames++;

    const seconds = (now - run.current.start) / 1000;

    if (seconds >= 4) {
      finish({
        fps: Math.round(run.current.frames / seconds),
        triangles: gl.info.render.triangles,
        calls: gl.info.render.calls,
      });
    }

    invalidate();
  });

  return null;
}

const button =
  "shrink-0 rounded-md border border-white/10 px-2.5 py-2 text-[11px] font-medium shadow-lg";

function Overlay({ levelId }: { levelId: LevelId }) {
  const { view, setView, measuring, result, startMeasure } = useProtoView();

  const showAllLevels = useMapUi((s) => s.showAllLevels);
  const hazardsVisible = useMapUi((s) => s.layers.hazards);

  const layout = levelId === "L1" ? L1 : levelId === "L2" ? L2 : L3;

  const views: [ProtoView, string][] = showAllLevels
    ? [["overview", "All-level overview"]]
    : [
        ["overview", "Overview"],
        ...Object.entries(layout.VIEWPOINTS).map(
          ([id, value]) => [id as ProtoView, value.label] as [ProtoView, string],
        ),
      ];

  return (
    <div className="absolute left-2 right-2 top-[4.5rem] z-10 flex max-w-full flex-col gap-1.5 sm:left-3 sm:right-auto sm:top-16 sm:gap-2">
      <div className="flex max-w-full gap-1.5 overflow-x-auto pb-1 sm:flex-wrap sm:overflow-visible">
        {views.map(([id, text]) => (
          <button
            key={id}
            type="button"
            aria-pressed={view === id}
            onClick={() => setView(id)}
            className={`${button} ${
              view === id ? "bg-[#d8e0e1] text-[#101619]" : "bg-[#101619]/90 text-[#c4cecf]"
            }`}
          >
            {text}
          </button>
        ))}

        <button
          type="button"
          onClick={startMeasure}
          disabled={measuring}
          className={`${button} hidden bg-[#101619]/90 text-[#c4cecf] sm:inline-flex`}
        >
          {measuring ? "Measuring…" : "Measure speed"}
        </button>
      </div>

      {hazardsVisible && (
        <div className="w-fit max-w-full rounded border border-amber-300/20 bg-[#101619]/90 px-2 py-1 font-mono text-[9px] text-amber-100/80 sm:text-[10px]">
          HAZARD LAYER · Awaiting authenticated live alerts · No simulated incidents
        </div>
      )}

      {result && (
        <p className="w-fit rounded bg-[#101619]/90 px-2 py-1 font-mono text-[10px] text-[#c4cecf]">
          {result.fps} fps, {result.triangles.toLocaleString("en")} triangles, {result.calls} draw
          calls
        </p>
      )}
    </div>
  );
}

export default function PrototypeScene() {
  const levelId = useMapUi((s) => s.levelId);
  const showAllLevels = useMapUi((s) => s.showAllLevels);

  return (
    <>
      <Canvas
        camera={{ position: [24, 44, 40], fov: 55, near: 0.1, far: 250 }}
        dpr={[1, 1.25]}
        frameloop="demand"
        gl={{ antialias: true, powerPreference: "high-performance" }}
        onPointerMissed={() => useMapUi.getState().selectFeature(null)}
      >
        <CameraRig />
        <Lighting />
        <Measure />

        <Suspense fallback={null}>
          {showAllLevels ? (
            LEVELS.map((level, index) => (
              <group key={level.id} position={[0, -index * 14.5, 0]}>
                <Rock levelId={level.id} />
                <PrototypeFeatures levelId={level.id} />
              </group>
            ))
          ) : (
            <group>
              <Rock levelId={levelId} />
              <PrototypeFeatures levelId={levelId} />
            </group>
          )}

          {showAllLevels && <ShaftInfrastructure />}
        </Suspense>
      </Canvas>

      <Overlay levelId={levelId} />
    </>
  );
}
