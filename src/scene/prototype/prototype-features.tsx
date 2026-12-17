/** Data-driven operational objects and mine infrastructure layered over the generated rock. */
import { useMemo } from "react";
import { Html } from "@react-three/drei";
import {
  CatmullRomCurve3,
  DoubleSide,
  EdgesGeometry,
  Shape,
  ShapeGeometry,
  TubeGeometry,
  Vector3,
} from "three";
import * as L1 from "@/mine/prototype/layout";
import * as L2 from "@/mine/prototype/layout-l2";
import * as L3 from "@/mine/prototype/layout-l3";
import { useMapUi } from "@/monitoring/store";
import type { LevelId } from "@/mine/levels";
import { useProtoView } from "./view-store";
import { useApiStore } from "@/monitoring/api-store";
import { alertsForSensor, alertsForZone, severityForAlerts } from "@/monitoring/spatial-mapping";

type ProtoZone = (typeof L1.PROTO_ZONES)[number];
type ProtoSensor = (typeof L1.PROTO_SENSORS)[number];
type Drive = {
  id: string;
  points: readonly (readonly [number, number])[];
  halfWidth: number;
  wall: number;
  apex: number;
};

type SensorRegistration = {
  serial: string;
  sensorType: string;
  mappedZone: { name: string; code: string };
};

const SENSOR_REGISTRY: Record<string, SensorRegistration> = {
  // Level 1
  "L1:proto-gd-01": {
    serial: "CO-003",
    sensorType: "Carbon monoxide",
    mappedZone: { name: "Crosscut junction", code: "L1-J1" },
  },
  "L1:proto-gd-02": {
    serial: "O2-003",
    sensorType: "Oxygen",
    mappedZone: { name: "Mining chamber", code: "L1-C1" },
  },
  "L1:proto-gd-03": {
    serial: "CH4-001",
    sensorType: "Methane",
    mappedZone: { name: "Shaft station", code: "L1-ST1" },
  },

  // Level 2
  "L2:l2-gd-01": {
    serial: "O2-001",
    sensorType: "Oxygen",
    mappedZone: { name: "West development junction", code: "L2-J1" },
  },
  "L2:l2-gd-02": {
    serial: "CO-001",
    sensorType: "Carbon monoxide",
    mappedZone: { name: "Northern extraction bay", code: "L2-C1" },
  },
  "L2:l2-gd-03": {
    serial: "CH4-002",
    sensorType: "Methane",
    mappedZone: { name: "Eastern shaft station", code: "L2-ST1" },
  },

  // Level 3
  "L3:l3-gd-01": {
    serial: "CO-002",
    sensorType: "Carbon monoxide",
    mappedZone: { name: "South decline junction", code: "L3-J1" },
  },
  "L3:l3-gd-02": {
    serial: "O2-002",
    sensorType: "Oxygen",
    mappedZone: { name: "Deep production chamber", code: "L3-C1" },
  },
  "L3:l3-gd-03": {
    serial: "CH4-003",
    sensorType: "Methane",
    mappedZone: { name: "Deep shaft station", code: "L3-ST1" },
  },
};

const label =
  "whitespace-nowrap rounded border border-white/15 bg-[#101619]/90 px-2 py-1 font-mono text-[10px] text-[#d3dcde]";
const steel = "#78858a";

function Zone({ zone, levelId }: { zone: ProtoZone; levelId: LevelId }) {
  const featureId = `${levelId.toLowerCase()}-${zone.id}`;
  const selected = useMapUi((s) => s.selectedFeature?.id === featureId);
  const showLabel = useMapUi((s) => s.layers.labels);
  const selectFeature = useMapUi((s) => s.selectFeature);
  const shape = useMemo(() => {
    const s = new Shape();
    zone.outline.forEach(([x, z], i) => (i ? s.lineTo(x, -z) : s.moveTo(x, -z)));
    s.closePath();
    return s;
  }, [zone]);
  const centre = zone.outline.reduce(
    (a, [x, z]) => [a[0] + x / zone.outline.length, a[1] + z / zone.outline.length],
    [0, 0],
  );
  return (
    <>
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0.14, 0]}
        onClick={(event) => {
          event.stopPropagation();
          if (event.delta > 4) return;
          selectFeature({
            kind: "zone",
            id: featureId,
            name: zone.name,
            code: zone.code,
            levelId,
            description: zone.description,
          });
        }}
      >
        <shapeGeometry args={[shape]} />
        <meshBasicMaterial
          color="#6fd3bd"
          transparent
          opacity={selected ? 0.22 : 0}
          depthWrite={false}
        />
      </mesh>
      {showLabel && (
        <Html position={[centre[0], 2.2, centre[1]]} center style={{ pointerEvents: "none" }}>
          <div className={label}>{zone.name}</div>
        </Html>
      )}
    </>
  );
}

function LiveZoneHazard({ zone, levelId }: { zone: ProtoZone; levelId: LevelId }) {
  const allAlerts = useApiStore((s) => s.alerts);
  const alerts = allAlerts.filter((alert) => alert.status !== "resolved");
  const visible = useMapUi((s) => s.layers.hazards);
  const selectFeature = useMapUi((s) => s.selectFeature);
  const hazardShape = useMemo(() => {
    const shape = new Shape();
    zone.outline.forEach(([x, z], index) =>
      index === 0 ? shape.moveTo(x, -z) : shape.lineTo(x, -z),
    );
    shape.closePath();
    return shape;
  }, [zone]);
  const matches = alertsForZone(alerts, { levelId, id: zone.id, code: zone.code, name: zone.name });
  const boundary = useMemo(
    () => new EdgesGeometry(new ShapeGeometry(hazardShape), 1),
    [hazardShape],
  );
  if (!visible || matches.length === 0) return null;
  const severity = severityForAlerts(matches) ?? "warning";
  const color = severity === "evacuate" ? "#ff3030" : severity === "danger" ? "#f04438" : "#e7ad35";
  const centre = zone.outline.reduce(
    (acc, point) => [
      acc[0] + point[0] / zone.outline.length,
      acc[1] + point[1] / zone.outline.length,
    ],
    [0, 0],
  );
  return (
    <group position={[0, 0.24, 0]}>
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0, 0]}
        onClick={(event) => {
          event.stopPropagation();
          selectFeature({
            kind: "zone",
            id: `${levelId.toLowerCase()}-${zone.id}`,
            name: zone.name,
            code: zone.code,
            levelId,
            description: zone.description,
          });
        }}
      >
        <shapeGeometry args={[hazardShape]} />
        <meshBasicMaterial
          color={color}
          transparent
          opacity={0.13}
          side={DoubleSide}
          depthWrite={false}
          polygonOffset
          polygonOffsetFactor={-1}
        />
      </mesh>
      <lineSegments geometry={boundary} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.012, 0]}>
        <lineBasicMaterial color={color} transparent opacity={0.9} depthWrite={false} />
      </lineSegments>
      <group position={[centre[0], 0.02, centre[1]]}>
        <mesh
          rotation={[-Math.PI / 2, 0, 0]}
          onClick={(event) => {
            event.stopPropagation();
            selectFeature({
              kind: "zone",
              id: `${levelId.toLowerCase()}-${zone.id}`,
              name: zone.name,
              code: zone.code,
              levelId,
              description: zone.description,
            });
          }}
        >
          <ringGeometry args={[2.2, 2.65, 48]} />
          <meshBasicMaterial color={color} transparent opacity={0.92} depthWrite={false} />
        </mesh>
        <pointLight color={color} intensity={1.8} distance={7} />
        <Html position={[0, 0.5, 0]} center style={{ pointerEvents: "none" }}>
          <div
            className="rounded border px-2 py-1 font-mono text-[10px] font-bold uppercase"
            style={{ background: "#180d0dE8", borderColor: color, color }}
          >
            {severity} · {matches.length} alert{matches.length === 1 ? "" : "s"}
          </div>
        </Html>
      </group>
    </group>
  );
}


function Sensor({
  sensor,
  levelId,
  registration,
}: {
  sensor: ProtoSensor;
  levelId: LevelId;
  registration?: SensorRegistration;
}) {
  const featureId = `${levelId.toLowerCase()}-${sensor.id.replace(/^l[123]-/, "")}`;
  const sensors = useApiStore((s) => s.sensors);

  // A marker is linked only when its serial exists in the backend catalogue.
  const registeredSensor = registration
    ? sensors.find((item) => item.serial_number === registration.serial)
    : undefined;

  const serial = registeredSensor?.serial_number;
  const sensorType =
    registeredSensor?.sensor_type_display || "Unregistered prototype sensor";
  const mappedZone = registeredSensor ? registration?.mappedZone : undefined;

  const selected = useMapUi((s) => s.selectedFeature?.id === featureId);
  const showLabel = useMapUi((s) => s.layers.labels);
  const selectFeature = useMapUi((s) => s.selectFeature);

  const loadReadings = useApiStore((s) => s.loadReadings);
  const allAlerts = useApiStore((s) => s.alerts);

  const sensorAlerts = alertsForSensor(allAlerts, serial || sensor.label);
  const sensorSeverity = severityForAlerts(sensorAlerts);

  const lensColor =
    sensorSeverity === "evacuate" || sensorSeverity === "danger"
      ? "#ff3939"
      : sensorSeverity === "warning"
        ? "#e6ad36"
        : "#a6c3b4";

  return (
    <group position={[...sensor.position]}>
      <mesh position={[0, -0.38, 0]}>
        <boxGeometry args={[0.12, 0.55, 0.42]} />
        <meshStandardMaterial
          color="#626e72"
          metalness={0.72}
          roughness={0.46}
        />
      </mesh>

      <mesh
        position={[0.12, 0, 0]}
        onClick={(event) => {
          event.stopPropagation();
          if (event.delta > 4) return;

          selectFeature({
            kind: "sensor",
            id: featureId,
            name: serial || sensor.label,
            levelId,
            sensorType,
            linked: Boolean(registeredSensor),
            serial: serial || null,
            mappedZone,
          });

          if (serial) void loadReadings(serial);
        }}
      >
        <boxGeometry args={[0.48, 0.58, 0.38]} />
        <meshStandardMaterial
          color={registeredSensor ? "#d7c15c" : "#d5ad39"}
          emissive={selected ? "#8a6a12" : "#352707"}
          emissiveIntensity={selected ? 0.8 : 0.2}
          roughness={0.58}
        />
      </mesh>

      <mesh position={[0.12, 0.13, 0.2]}>
        <sphereGeometry args={[0.075, 10, 8]} />
        <meshStandardMaterial
          color={lensColor}
          emissive={lensColor}
          emissiveIntensity={sensorSeverity ? 1.3 : 0.45}
        />
      </mesh>

      <mesh position={[0.12, -0.34, 0]}>
        <boxGeometry args={[0.26, 0.08, 0.24]} />
        <meshStandardMaterial
          color="#414b4e"
          metalness={0.5}
          roughness={0.65}
        />
      </mesh>

      {showLabel && (
        <Html
          position={[0, 0.62, 0]}
          center
          style={{ pointerEvents: "none" }}
        >
          <div className={label}>
            {serial || sensor.label} ·{" "}
            {sensorSeverity
              ? sensorSeverity.toUpperCase()
              : registeredSensor
                ? "LINKED"
                : "UNLINKED"}
          </div>
        </Html>
      )}
    </group>
  );
}


function pathCurve(points: readonly (readonly [number, number])[], y = 0) {
  return new CatmullRomCurve3(
    points.map(([x, z]) => new Vector3(x, y, z)),
    false,
    "catmullrom",
    0.22,
  );
}

function SupportFrame({ drive, t }: { drive: Drive; t: number }) {
  const geometry = useMemo(() => {
    const path = pathCurve(drive.points);
    const centre = path.getPointAt(t);
    const tangent = path.getTangentAt(t).normalize();
    const side = new Vector3(-tangent.z, 0, tangent.x).normalize();
    const points: Vector3[] = [
      centre.clone().addScaledVector(side, drive.halfWidth).setY(0.12),
      centre.clone().addScaledVector(side, drive.halfWidth).setY(drive.wall),
    ];
    for (let i = 0; i <= 12; i++) {
      const angle = (Math.PI * i) / 12;
      points.push(
        centre
          .clone()
          .addScaledVector(side, Math.cos(angle) * drive.halfWidth)
          .setY(drive.wall + Math.sin(angle) * (drive.apex - drive.wall)),
      );
    }
    points.push(centre.clone().addScaledVector(side, -drive.halfWidth).setY(0.12));
    return new TubeGeometry(new CatmullRomCurve3(points), 28, 0.075, 8, false);
  }, [drive, t]);
  const path = pathCurve(drive.points);
  const centre = path.getPointAt(t);
  const tangent = path.getTangentAt(t).normalize();
  const side = new Vector3(-tangent.z, 0, tangent.x).normalize();
  return (
    <group>
      <mesh geometry={geometry}>
        <meshStandardMaterial color={steel} metalness={0.72} roughness={0.48} />
      </mesh>
      {[-1, 1].map((sign) => (
        <mesh
          key={sign}
          position={[
            centre.x + side.x * drive.halfWidth * sign,
            0.14,
            centre.z + side.z * drive.halfWidth * sign,
          ]}
        >
          <boxGeometry args={[0.42, 0.12, 0.34]} />
          <meshStandardMaterial color="#59666b" metalness={0.65} roughness={0.58} />
        </mesh>
      ))}
      {[-0.78, 0, 0.78].map((offset) => (
        <group
          key={offset}
          position={[centre.x + side.x * offset, drive.apex + 0.28, centre.z + side.z * offset]}
        >
          <mesh>
            <cylinderGeometry args={[0.035, 0.035, 0.72, 6]} />
            <meshStandardMaterial color="#a4adb0" metalness={0.82} roughness={0.38} />
          </mesh>
          <mesh position={[0, -0.34, 0]}>
            <boxGeometry args={[0.22, 0.055, 0.22]} />
            <meshStandardMaterial color="#8e999d" metalness={0.75} roughness={0.42} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

function DriveGroundSupport({ drive }: { drive: Drive }) {
  const count = Math.max(3, Math.floor(pathCurve(drive.points).getLength() / 6));
  const positions = useMemo(
    () => Array.from({ length: count }, (_, i) => (i + 1) / (count + 1)),
    [count],
  );
  return (
    <>
      {positions.map((t) => (
        <SupportFrame key={`${drive.id}-${t}`} drive={drive} t={t} />
      ))}
    </>
  );
}

function DriveCableTray({ drive }: { drive: Drive }) {
  const curves = useMemo(() => {
    const base = pathCurve(drive.points);
    const tray: Vector3[] = [];
    const cableA: Vector3[] = [];
    const cableB: Vector3[] = [];
    for (let i = 0; i <= 28; i++) {
      const t = i / 28;
      const p = base.getPointAt(t);
      const tangent = base.getTangentAt(t).normalize();
      const side = new Vector3(-tangent.z, 0, tangent.x).normalize();
      const offset = side.multiplyScalar(drive.halfWidth * 0.68);
      tray.push(p.clone().add(offset).setY(2.25));
      cableA.push(
        p
          .clone()
          .add(offset)
          .add(new Vector3(0, -0.14, 0.12))
          .setY(2.11),
      );
      cableB.push(
        p
          .clone()
          .add(offset)
          .add(new Vector3(0, -0.14, -0.12))
          .setY(2.11),
      );
    }
    return [tray, cableA, cableB].map((points) => new CatmullRomCurve3(points));
  }, [drive]);
  return (
    <group>
      <mesh>
        <tubeGeometry args={[curves[0], 56, 0.065, 8, false]} />
        <meshStandardMaterial color="#737e82" metalness={0.7} roughness={0.55} />
      </mesh>
      <mesh>
        <tubeGeometry args={[curves[1], 56, 0.025, 6, false]} />
        <meshStandardMaterial color="#c18a35" metalness={0.25} roughness={0.65} />
      </mesh>
      <mesh>
        <tubeGeometry args={[curves[2], 56, 0.025, 6, false]} />
        <meshStandardMaterial color="#333b40" metalness={0.25} roughness={0.65} />
      </mesh>
    </group>
  );
}

function VentilationDuct({ points }: { points: readonly (readonly [number, number, number])[] }) {
  const curve = useMemo(
    () =>
      new CatmullRomCurve3(
        points.map((p) => new Vector3(...p)),
        false,
        "catmullrom",
        0.15,
      ),
    [points],
  );
  return (
    <group>
      <mesh>
        <tubeGeometry args={[curve, 96, 0.38, 12, false]} />
        <meshStandardMaterial color="#9a9fa0" metalness={0.48} roughness={0.62} />
      </mesh>
      <mesh>
        <tubeGeometry args={[curve, 96, 0.405, 12, false]} />
        <meshStandardMaterial color="#68777b" metalness={0.38} roughness={0.72} wireframe />
      </mesh>
    </group>
  );
}

function MineLighting({ drives, active }: { drives: readonly Drive[]; active: boolean }) {
  const inside = useProtoView((s) => s.view !== "overview");
  const fixtures = useMemo(
    () =>
      drives.flatMap((drive) => {
        const path = pathCurve(drive.points);
        return [0.25, 0.72].map((t) => {
          const p = path.getPointAt(t);
          return [p.x, drive.apex - 0.25, p.z] as [number, number, number];
        });
      }),
    [drives],
  );
  return (
    <>
      {fixtures.map((p, i) => (
        <group key={i} position={p}>
          <mesh>
            <boxGeometry args={[0.72, 0.16, 0.34]} />
            <meshStandardMaterial
              color="#d0b987"
              emissive="#e8a957"
              emissiveIntensity={1.25}
              metalness={0.28}
              roughness={0.42}
            />
          </mesh>
          <mesh position={[0, -0.1, 0]}>
            <boxGeometry args={[0.5, 0.025, 0.2]} />
            <meshStandardMaterial color="#fff0c8" emissive="#ffc66d" emissiveIntensity={2.2} />
          </mesh>
          {active && inside && i < 4 && (
            <pointLight
              position={[0, -0.25, 0]}
              intensity={7}
              distance={11}
              decay={2}
              color="#ffd6a0"
            />
          )}
        </group>
      ))}
    </>
  );
}

export function PrototypeFeatures({ levelId }: { levelId: LevelId }) {
  const layers = useMapUi((s) => s.layers);
  const selectedLevel = useMapUi((s) => s.levelId);
  const showAllLevels = useMapUi((s) => s.showAllLevels);
  const layout = levelId === "L1" ? L1 : levelId === "L2" ? L2 : L3;
  const { PROTO_SENSORS, PROTO_VENT, PROTO_ZONES, SHAFT, DRIVES } = layout;
  const activeLighting = !showAllLevels && selectedLevel === levelId;
  return (
    <>
      {layers.zones &&
        PROTO_ZONES.map((zone) => (
          <Zone key={`${levelId}-${zone.id}`} zone={zone} levelId={levelId} />
        ))}
      {PROTO_ZONES.map((zone) => (
        <LiveZoneHazard key={`hazard-${levelId}-${zone.id}`} zone={zone} levelId={levelId} />
      ))}

      {layers.sensors &&
        PROTO_SENSORS.map((sensor) => (
          <Sensor
            key={`${levelId}-${sensor.id}`}
            sensor={sensor}
            levelId={levelId}
            registration={SENSOR_REGISTRY[`${levelId}:${sensor.id}`]}
          />
        ))}

      {layers.groundSupport &&
        DRIVES.map((drive) => <DriveGroundSupport key={`${levelId}-${drive.id}`} drive={drive} />)}
      {layers.ventilation && <VentilationDuct points={PROTO_VENT} />}
      {layers.infrastructure &&
        DRIVES.map((drive) => <DriveCableTray key={`${levelId}-${drive.id}`} drive={drive} />)}
      {layers.lighting && <MineLighting drives={DRIVES} active={activeLighting} />}
      {layers.shafts && (
        <mesh position={[SHAFT.center[0], 0.12, SHAFT.center[1]]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[SHAFT.radius - 0.15, 0.07, 8, 48]} />
          <meshStandardMaterial color="#c9a227" roughness={0.6} />
        </mesh>
      )}
    </>
  );
}
