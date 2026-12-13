import { Row } from "./parts";
import { useContext, useMemo, useRef, useCallback } from "react";
import { useFrame } from "@react-three/fiber";
import * as T from "three";
import {
  Box,
  Disc,
  Mat,
  Pool,
  Ring,
  Theme,
  black,
  metal,
  pi,
  seq,
  silver,
  usePaint,
  type V,
} from "./parts";
import { Screen } from "./screens";
function Slab({
  y,
  w,
  d,
  h,
  c,
  l = 0,
}: {
  y: number;
  w: number;
  d: number;
  h: number;
  c: string;
  l?: number;
}) {
  const shape = useMemo(() => {
    const a = w / 2,
      b = d / 2,
      t = 0.43;
    return new T.Shape(
      [
        [-a + t, -b],
        [a - t, -b],
        [a, -b + t],
        [a, b - t],
        [a - t, b],
        [-a + t, b],
        [-a, b - t],
        [-a, -b + t],
      ].map(([x, z]) => new T.Vector2(x, z))
    );
  }, [w, d]);
  return (
    <mesh position={[0, y, 0]} rotation={[-pi / 2, 0, 0]}>
      <extrudeGeometry
        args={[shape, { depth: h, bevelThickness: 0.018, bevelSize: 0.024, bevelSegments: 1 }]}
      />
      <Mat color={c} lit={l} />
    </mesh>
  );
}
function Surface() {
  const { neon, wire } = useContext(Theme);
  const draw = useCallback(
    (g: CanvasRenderingContext2D) => {
      const w = 1840,
        h = 1200;
      g.strokeStyle = wire ? neon : "#699cce66";
      g.lineWidth = 1;
      for (let i = 0; i <= w; i += 40) {
        g.beginPath();
        g.moveTo(i, 0);
        g.lineTo(i, h);
        g.moveTo(0, i);
        g.lineTo(w, i);
        g.stroke();
      }
      for (let i = 0; i < w; i += 200)
        for (let j = 0; j < h; j += 200) {
          g.fillStyle = "#bceaff99";
          g.fillRect(i - 6, j - 1, 12, 2);
          g.fillRect(i - 1, j - 6, 2, 12);
        }
      for (let i = 0; i < 6; i++)
        for (let j = 0; j < 4; j++) {
          let x = i * 304 + 10,
            y = j * 295 + 10;
          g.strokeStyle = "#030718";
          g.lineWidth = 5;
          g.beginPath();
          g.roundRect(x, y, 300, 291, 14);
          g.stroke();
          g.strokeStyle = "#a3ccff66";
          g.lineWidth = 2;
          g.stroke();
          for (let k = 0; k < 4; k++) {
            g.fillStyle = "#030815";
            g.fillRect(x + 12 + (k % 2) * 270, y + 12 + Math.floor(k / 2) * 260, 7, 7);
          }
        }
      for (const [x, y] of [
        [0, 0],
        [0, h],
        [w, 0],
        [w, h],
      ]) {
        g.save();
        g.translate(x, y);
        g.scale(x ? -1 : 1, y ? -1 : 1);
        g.beginPath();
        g.moveTo(0, 0);
        g.lineTo(58, 0);
        g.lineTo(0, 58);
        g.closePath();
        g.clip();
        g.clearRect(0, 0, 58, 58);
        g.restore();
      }
      g.font = "bold 40px monospace";
      g.fillStyle = "#afccef";
      g.fillText("SK  //  LAB   01", 710, 1130);
      for (let i = 0; i < 15; i++) g.fillRect(42 + i * 13, 1045, 6, 67);
    },
    [neon, wire]
  );
  const map = usePaint(draw, 1840, 1200);
  return (
    <mesh position={[0, 0.003, 0]} rotation={[-pi / 2, 0, 0]}>
      <planeGeometry args={[9.2, 6]} />
      <meshBasicMaterial map={map} transparent opacity={wire ? 0.6 : 0.76} depthWrite={false} />
    </mesh>
  );
}
const routes: V[][] = [
  [
    [-3, 0.06, 0.15],
    [-2, 0.06, 0.15],
    [-1.5, 0.06, 0.65],
    [0.65, 0.06, 0.65],
    [1.36, 0.06, 1.36],
  ],
  [
    [-3, 0.06, 0.15],
    [-2, 0.06, 0.15],
    [-1.65, 0.06, -0.2],
    [-1.65, 0.06, -1.1],
  ],
  [
    [-3, 0.06, 0.15],
    [-2, 0.06, 0.15],
    [-1.65, 0.06, 0.5],
    [1.95, 0.06, 0.5],
    [2.9, 0.06, -0.45],
  ],
  [
    [-3, 0.06, 0.15],
    [-3, 0.06, 0.8],
    [-2.4, 0.06, 1.4],
    [-2.4, 0.06, 2],
  ],
];
function Fiber({ index, traffic }: { index: number; traffic: number }) {
  const { neon, purple } = useContext(Theme);
  const curve = useMemo(
    () =>
      new T.CatmullRomCurve3(
        routes[index].map(([x, y, z]) => new T.Vector3(x, y, z - index * 0.098)),
        false,
        "catmullrom",
        0.1
      ),
    [index]
  );
  const group = useRef<T.Group>(null!);
  useFrame(() => {
    const t = (performance.now() - traffic) / 1000;
    group.current.visible = traffic > 0 && t < 4;
    if (group.current.visible)
      group.current.children.forEach((o, i) => curve.getPointAt((t * 1.3 + i / 4) % 1, o.position));
  });
  return (
    <>
      <mesh>
        <tubeGeometry args={[curve, 48, 0.029, 6]} />
        <Mat color={black} />
      </mesh>
      <mesh position-y={0.017}>
        <tubeGeometry args={[curve, 48, 0.016, 6]} />
        <Mat color={index % 2 ? purple : neon} lit={1.65} />
      </mesh>
      <group ref={group}>
        {seq(4).map((i) => (
          <mesh key={i}>
            <sphereGeometry args={[0.06, 8, 8]} />
            <Mat color={neon} lit={12} />
          </mesh>
        ))}
      </group>
    </>
  );
}
function Engine({ x, z }: { x: number; z: number }) {
  const { neon } = useContext(Theme);
  const jets = useRef<T.Points>(null!);
  const points = useMemo(
    () =>
      Float32Array.from(
        seq(180).map((i) => (i % 3 === 1 ? -Math.random() * 0.85 : (Math.random() - 0.5) * 0.56))
      ),
    []
  );
  useFrame((_, dt) => {
    const a = jets.current.geometry.attributes.position;
    for (let i = 0; i < a.count; i++) {
      const y = a.getY(i) - dt * 1.4;
      a.setY(i, y < -0.85 ? 0 : y);
    }
    a.needsUpdate = true;
  });
  return (
    <group position={[x, -0.68, z]}>
      <Disc p={[0, 0, 0]} d={1.35} top={1.6} h={0.29} c={black} n={12} />
      <Ring p={[0, -0.16, 0]} d={1.08} c={neon} w={0.04} />
      <Ring p={[0, -0.18, 0]} d={0.7} c="#88ddff" w={0.055} />
      <points ref={jets} position-y={-0.18}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[points, 3]} />
        </bufferGeometry>
        <pointsMaterial transparent opacity={0.38} size={0.023} color={neon} />
      </points>
    </group>
  );
}
export function Deck({ traffic, cycle }: { traffic: number; cycle: () => void }) {
  const { neon, hot, wire } = useContext(Theme);
  return (
    <>
      <Slab y={-0.74} w={8.75} d={5.65} h={0.24} c={black} />
      <Slab y={-0.57} w={9.37} d={6.23} h={0.2} c={metal} />
      <Slab y={-0.36} w={9.38} d={6.24} h={0.05} c={neon} l={3} />
      <Slab y={-0.29} w={9.46} d={6.32} h={0.19} c={black} />
      <Slab y={-0.085} w={9.43} d={6.29} h={0.045} c={silver} />
      <Slab y={-0.045} w={9.39} d={6.25} h={0.025} c="#293950" />
      <Surface />
      {seq(4).map((i) => (
        <group key={i} rotation-y={(i * pi) / 2}>
          <group position-z={i % 2 ? 4.74 : 3.17}>
            {[-1, 1].map((side) => (
              <group key={side} position-x={side * (i % 2 ? 1.86 : 3.34)}>
                <Box p={[0, -0.3, 0]} s={[1.23, 0.55, 0.135]} b={0.05} c={metal} />
                <Box p={[0, -0.29, 0.07]} s={[1.03, 0.37, 0.03]} c={black} />
                <Row
                  count={9}
                  p={[0, -0.29, 0.1]}
                  gap={0.105}
                  angle={-0.32}
                  s={[0.047, 0.3, 0.05]}
                  c={silver}
                />
              </group>
            ))}
            <Box p={[0, -0.29, 0]} s={[1.22, 0.49, 0.15]} b={0.05} c={black} />
            {seq(5).map((k) => (
              <Box
                key={k}
                p={[(k - 2) * 0.16, -0.29, 0.079]}
                s={[0.085, 0.15, 0.02]}
                c={neon}
                l={2.4}
                r={[0, 0, -0.38]}
              />
            ))}
          </group>
        </group>
      ))}
      {[-1, 1].flatMap((x) =>
        [-1, 1].map((z) => <Engine key={x + ":" + z} x={x * 3.55} z={z * 2.07} />)
      )}
      <group position={[0, -0.77, 0]} rotation-x={pi / 2}>
        <Screen kind="plate" p={[0, 0, 0]} width={1.1} height={0.67} />
      </group>
      {routes.map((_, i) => (
        <Fiber key={i} index={i} traffic={traffic} />
      ))}
      <group
        position={[3.48, 0.12, 2.25]}
        onPointerOver={(e) => {
          e.stopPropagation();
          (e.nativeEvent.target as HTMLElement).style.cursor = "pointer";
        }}
        onPointerOut={(e) => {
          (e.nativeEvent.target as HTMLElement).style.cursor = "";
        }}
        onClick={(e) => {
          e.stopPropagation();
          if (e.delta < 5) cycle();
        }}
      >
        <Box p={[0, 0, 0]} s={[1.15, 0.24, 0.79]} c={metal} b={0.065} />
        <Box p={[0, 0.13, 0]} s={[0.89, 0.04, 0.57]} c={black} />
        <Box
          p={[hot ? 0.24 : wire ? 0 : -0.24, 0.23, 0]}
          s={[0.38, 0.22, 0.49]}
          b={0.04}
          c={hot ? neon : "#ff8035"}
          l={1.45}
        />
        <Pool p={[0, -0.1, 0]} c={wire ? neon : "#ff7733"} d={2} />
      </group>
    </>
  );
}
