import { useEffect, useMemo, useRef } from "react";
import { Canvas, useThree } from "@react-three/fiber";
import { Html, MapControls } from "@react-three/drei";
import { BufferGeometry, CatmullRomCurve3, Color, DoubleSide, EdgesGeometry, Float32BufferAttribute, PerspectiveCamera, Shape, ShapeGeometry, Vector3 } from "three";
import type { LevelId } from "@/mine/levels";
import { LEVEL_ELEVATIONS } from "@/mine/layout";
import { SHAFTS, TUNNELS, ZONES } from "@/mine/layout";
import { SENSOR_PLACEMENTS } from "@/mine/placements";
import type { MineFeatureSelection, SensorPlacement, TunnelDefinition, ZoneDefinition } from "@/mine/types";
import { useMapUi } from "@/monitoring/store";

const LEVELS: LevelId[] = ["L1", "L2", "L3"];

type ControlsHandle = { target: Vector3; update: () => void; object: PerspectiveCamera };

function ZoneMesh({ zone, active, selected, onSelect, showLabels }: { zone: ZoneDefinition; active: boolean; selected: boolean; onSelect: () => void; showLabels: boolean }) {
  const shape = useMemo(() => {
    const value = new Shape();
    zone.outline.forEach(([x, z], index) => index === 0 ? value.moveTo(x, -z) : value.lineTo(x, -z));
    value.closePath();
    return value;
  }, [zone]);
  const geometry = useMemo(() => new ShapeGeometry(shape), [shape]);
  const edges = useMemo(() => new EdgesGeometry(geometry), [geometry]);
  return (
    <group position={zone.center} rotation={[-Math.PI / 2, 0, 0]}>
      <mesh geometry={geometry} position={[0, 0, -0.34]} onClick={(event) => { event.stopPropagation(); onSelect(); }}>
        <meshStandardMaterial color={selected ? "#477d78" : active ? "#293b3b" : "#20292b"} transparent opacity={active ? (selected ? 0.52 : 0.22) : 0.055} roughness={0.96} side={DoubleSide} depthWrite={false} />
      </mesh>
      <lineSegments geometry={edges} position={[0, 0, -0.29]}>
        <lineBasicMaterial color={selected ? "#b5e8dc" : active ? "#9aaead" : "#455354"} transparent opacity={active ? 1 : 0.18} />
      </lineSegments>
      {showLabels && active && (
        <Html position={[0, 0, 0.1]} center distanceFactor={105} style={{ pointerEvents: "none" }}>
          <div className="rounded-md border border-[#829895]/35 bg-[#11191d]/90 px-2.5 py-1.5 text-center shadow-lg backdrop-blur-sm">
            <div className="whitespace-nowrap font-mono text-[10px] tracking-wider text-[#9fb3b2]">{zone.code}</div>
            <div className="whitespace-nowrap text-xs font-semibold text-[#e3e9e8]">{zone.name}</div>
          </div>
        </Html>
      )}
    </group>
  );
}

/** Build an excavated passage from separate side walls, a translucent arched roof and a solid floor. */
function buildTunnelGeometry(tunnel: TunnelDefinition) {
  const curve = new CatmullRomCurve3(tunnel.points.map((point) => new Vector3(...point)));
  const samples = curve.getPoints(48);
  const radius = tunnel.radius;
  const wallHeight = 1.35;
  const archSteps = 16;
  const profile: [number, number][] = [[-radius, 0], [-radius, wallHeight]];
  for (let i = 0; i <= archSteps; i += 1) {
    const angle = Math.PI - Math.PI * i / archSteps;
    profile.push([radius * Math.cos(angle), wallHeight + radius * Math.sin(angle)]);
  }
  profile.push([radius, 0]);

  const positions: number[] = [];
  samples.forEach((point, ring) => {
    const tangent = curve.getTangent(ring / (samples.length - 1)).normalize();
    const side = new Vector3().crossVectors(tangent, new Vector3(0, 1, 0)).normalize();
    profile.forEach(([offset, height]) => {
      const vertex = point.clone().addScaledVector(side, offset).add(new Vector3(0, height, 0));
      positions.push(vertex.x, vertex.y, vertex.z);
    });
  });

  const ringSize = profile.length;
  const wallIndices: number[] = [];
  const roofIndices: number[] = [];
  for (let ring = 0; ring < samples.length - 1; ring += 1) {
    for (let part = 0; part < ringSize - 1; part += 1) {
      const a = ring * ringSize + part;
      const b = a + ringSize;
      const target = part === 0 || part === ringSize - 2 ? wallIndices : roofIndices;
      target.push(a, b, a + 1, a + 1, b, b + 1);
    }
  }

  const makeSurface = (indices: number[]) => {
    const geometry = new BufferGeometry();
    geometry.setAttribute("position", new Float32BufferAttribute(positions, 3));
    geometry.setIndex(indices);
    geometry.computeVertexNormals();
    return geometry;
  };

  // Add open arch ribs at regular intervals. These make the excavation readable
  // from the cutaway camera without closing the passage with an opaque roof.
  const ribPositions: number[] = [];
  for (let ring = 3; ring < samples.length - 1; ring += 6) {
    const point = samples[ring];
    const tangent = curve.getTangent(ring / (samples.length - 1)).normalize();
    const side = new Vector3().crossVectors(tangent, new Vector3(0, 1, 0)).normalize();
    const arch = profile.slice(1, -1);
    for (let part = 0; part < arch.length - 1; part += 1) {
      const [offsetA, heightA] = arch[part];
      const [offsetB, heightB] = arch[part + 1];
      const a = point.clone().addScaledVector(side, offsetA).add(new Vector3(0, heightA, 0));
      const b = point.clone().addScaledVector(side, offsetB).add(new Vector3(0, heightB, 0));
      ribPositions.push(a.x, a.y, a.z, b.x, b.y, b.z);
    }
  }
  const ribs = new BufferGeometry();
  ribs.setAttribute("position", new Float32BufferAttribute(ribPositions, 3));

  const floorPositions: number[] = [];
  const floorIndices: number[] = [];
  samples.forEach((point, ring) => {
    const tangent = curve.getTangent(ring / (samples.length - 1)).normalize();
    const side = new Vector3().crossVectors(tangent, new Vector3(0, 1, 0)).normalize();
    const left = point.clone().addScaledVector(side, -radius).add(new Vector3(0, 0.045, 0));
    const right = point.clone().addScaledVector(side, radius).add(new Vector3(0, 0.045, 0));
    floorPositions.push(left.x, left.y, left.z, right.x, right.y, right.z);
  });
  for (let i = 0; i < samples.length - 1; i += 1) {
    const a = i * 2;
    floorIndices.push(a, a + 2, a + 1, a + 1, a + 2, a + 3);
  }
  const floor = new BufferGeometry();
  floor.setAttribute("position", new Float32BufferAttribute(floorPositions, 3));
  floor.setIndex(floorIndices);
  floor.computeVertexNormals();
  return { walls: makeSurface(wallIndices), roof: makeSurface(roofIndices), floor, ribs };
}

function TunnelMesh({ tunnel, active }: { tunnel: TunnelDefinition; active: boolean }) {
  const geometry = useMemo(() => buildTunnelGeometry(tunnel), [tunnel]);
  return (
    <group>
      <mesh geometry={geometry.walls}>
        <meshStandardMaterial color={active ? "#59666a" : "#303a3d"} side={DoubleSide} roughness={0.98} metalness={0.01} transparent opacity={active ? 0.88 : 0.12} />
      </mesh>
      <mesh geometry={geometry.roof}>
        <meshStandardMaterial color={active ? "#9aa8a8" : "#455053"} side={DoubleSide} roughness={1} transparent opacity={active ? 0.035 : 0.012} depthWrite={false} />
      </mesh>
      <lineSegments geometry={geometry.ribs}>
        <lineBasicMaterial color={active ? "#9aa9a8" : "#536064"} transparent opacity={active ? 0.48 : 0.10} />
      </lineSegments>
      <mesh geometry={geometry.floor}>
        <meshStandardMaterial color={active ? "#566164" : "#252e31"} side={DoubleSide} roughness={0.96} transparent opacity={active ? 1 : 0.16} />
      </mesh>
    </group>
  );
}

function ShaftMesh({ x, z, fromY, toY, active }: { x: number; z: number; fromY: number; toY: number; active: boolean }) {
  const height = Math.abs(fromY - toY);
  const centerY = (fromY + toY) / 2;
  return (
    <group position={[x, centerY, z]}>
      <mesh>
        <cylinderGeometry args={[2.15, 2.15, height, 20, 1, true]} />
        <meshStandardMaterial color="#778487" transparent opacity={active ? 0.34 : 0.11} side={DoubleSide} metalness={0.12} roughness={0.84} />
      </mesh>
      {LEVELS.map((level) => <group key={level} position={[0, LEVEL_ELEVATIONS[level] - centerY, 0]}>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[2.35, 0.16, 8, 24]} />
          <meshStandardMaterial color={active ? "#a0abad" : "#465255"} metalness={0.22} roughness={0.7} />
        </mesh>
        <mesh position={[0, -0.18, 0]}>
          <cylinderGeometry args={[2.05, 2.05, 0.12, 20]} />
          <meshStandardMaterial color="#303b3e" roughness={0.9} />
        </mesh>
      </group>)}
    </group>
  );
}

function SensorMarker({ placement, active, selected, onSelect, showLabels }: { placement: SensorPlacement; active: boolean; selected: boolean; onSelect: () => void; showLabels: boolean }) {
  const [x, y, z] = placement.position;
  return (
    <group position={[x, y, z]}>
      <mesh onClick={(event) => { event.stopPropagation(); onSelect(); }}>
        <sphereGeometry args={[selected ? 1.05 : 0.78, 16, 16]} />
        <meshStandardMaterial color={selected ? "#d4e0e1" : "#929da3"} emissive={selected ? "#607c80" : "#222a2e"} emissiveIntensity={0.35} roughness={0.4} />
      </mesh>
      <mesh position={[0, -0.75, 0]} onClick={(event) => { event.stopPropagation(); onSelect(); }}>
        <cylinderGeometry args={[0.12, 0.12, 1.35, 8]} />
        <meshStandardMaterial color="#8b969b" />
      </mesh>
      {showLabels && active && (
        <Html position={[0, 1.6, 0]} center distanceFactor={90} style={{ pointerEvents: "none" }}>
          <div className="whitespace-nowrap rounded border border-white/15 bg-[#101619]/95 px-2 py-1 font-mono text-[10px] text-[#c7d0d2] shadow-lg">
            {placement.label} <span className="text-[#929da3]">· UNLINKED</span>
          </div>
        </Html>
      )}
    </group>
  );
}

function MineContents() {
  const levelId = useMapUi((state) => state.levelId);
  const layers = useMapUi((state) => state.layers);
  const selectedFeature = useMapUi((state) => state.selectedFeature);
  const cameraView = useMapUi((state) => state.cameraView);
  const resetViewVersion = useMapUi((state) => state.resetViewVersion);
  const selectFeature = useMapUi((state) => state.selectFeature);
  const controlsRef = useRef<ControlsHandle | null>(null);
  const { camera, invalidate } = useThree();

  useEffect(() => {
    const elevation = LEVEL_ELEVATIONS[levelId];
    const controls = controlsRef.current;
    if (!controls) return;
    controls.target.set(0, elevation, 0);
    if (cameraView === "top") camera.position.set(0, elevation + 92, 8);
    else camera.position.set(62, elevation + 66, 70);
    camera.lookAt(0, elevation, 0);
    controls.update();
    invalidate();
  }, [levelId, cameraView, resetViewVersion, camera, invalidate]);

  const chooseZone = (zone: ZoneDefinition) => {
    const feature: MineFeatureSelection = { kind: "zone", id: zone.id, name: zone.name, code: zone.code, levelId: zone.levelId, description: zone.description };
    selectFeature(feature);
  };
  const chooseSensor = (placement: SensorPlacement) => {
    const feature: MineFeatureSelection = { kind: "sensor", id: placement.id, name: placement.label, levelId: placement.levelId, sensorType: placement.type, linked: false };
    selectFeature(feature);
  };

  return (
    <>
      <color attach="background" args={[new Color("#101518")]} />
      <fog attach="fog" args={["#101518", 115, 235]} />
      <ambientLight intensity={1.05} />
      <hemisphereLight args={["#c5d4d2", "#20282b", 0.72]} />
      <directionalLight position={[35, 65, 25]} intensity={1.8} color="#d6e0df" />
      <pointLight position={[35, -12, 22]} intensity={18} distance={75} color="#8a795b" />
      <pointLight position={[-35, 18, -25]} intensity={35} distance={100} color="#547d83" />
      <gridHelper args={[150, 30, "#364247", "#252f34"]} position={[0, -30.3, 0]} />

      {LEVELS.map((id) => {
        const active = id === levelId;
        const elevation = LEVEL_ELEVATIONS[id];
        return (
          <group key={id}>
            <mesh position={[0, elevation - 0.75, 0]} rotation={[-Math.PI / 2, 0, 0]}>
              <planeGeometry args={[122, 92]} />
              <meshStandardMaterial color={active ? "#202b2e" : "#151c20"} transparent opacity={active ? 0.82 : 0.13} roughness={1} />
            </mesh>
            {layers.zones && ZONES.filter((zone) => zone.levelId === id).map((zone) => (
              <ZoneMesh key={zone.id} zone={zone} active={active} selected={selectedFeature?.id === zone.id} onSelect={() => chooseZone(zone)} showLabels={layers.labels} />
            ))}
            {layers.tunnels && TUNNELS.filter((tunnel) => tunnel.levelId === id).map((tunnel) => <TunnelMesh key={tunnel.id} tunnel={tunnel} active={active} />)}
            {layers.ventilation && (
              <mesh>
                <tubeGeometry args={[new CatmullRomCurve3([new Vector3(-47, elevation + 0.65, -3), new Vector3(-5, elevation + 0.65, -3), new Vector3(38, elevation + 0.65, -3)]), 32, 0.12, 6, false]} />
                <meshBasicMaterial color="#9a8053" transparent opacity={active ? 0.95 : 0.16} />
              </mesh>
            )}
            {layers.sensors && SENSOR_PLACEMENTS.filter((placement) => placement.levelId === id).map((placement) => (
              <SensorMarker key={placement.id} placement={placement} active={active} selected={selectedFeature?.id === placement.id} onSelect={() => chooseSensor(placement)} showLabels={layers.labels} />
            ))}
          </group>
        );
      })}

      {layers.shafts && SHAFTS.map((shaft) => <ShaftMesh key={shaft.id} {...shaft} active={true} />)}

      <MapControls
        ref={controlsRef as never}
        makeDefault
        enableDamping
        dampingFactor={0.08}
        enablePan
        enableRotate
        enableZoom
        minDistance={24}
        maxDistance={180}
        minPolarAngle={0.22}
        maxPolarAngle={1.48}
        screenSpacePanning={false}
        mouseButtons={{ LEFT: 2, MIDDLE: 1, RIGHT: 0 }}
      />
    </>
  );
}

export default function MineScene() {
  return (
    <Canvas
      camera={{ position: [65, 57, 66], fov: 42, near: 0.1, far: 340 }}
      dpr={[1, 1.5]}
      frameloop="demand"
      gl={{ antialias: true, alpha: false, powerPreference: "low-power" }}
      onCreated={({ gl }) => { gl.setClearColor("#101518"); }}
      onPointerMissed={() => useMapUi.getState().selectFeature(null)}
    >
      <MineContents />
    </Canvas>
  );
}
