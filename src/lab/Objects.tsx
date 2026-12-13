import { Row } from "./parts";
import { useContext, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as T from "three";
import { Box, Disc, Mat, Ring, Theme, black, metal, pi, seq, silver, type V } from "./parts";
import { Screen } from "./screens";

function Fan({ y }: { y: number }) {
  const ref = useRef<T.Group>(null!);
  const { neon, hot } = useContext(Theme);
  useFrame((_, dt) => (ref.current.rotation.z += dt * (hot ? 17 : 2)));
  return (
    <group position={[-0.851, y, 0]} rotation-y={-pi / 2}>
      <Ring d={0.91} c={neon} w={0.023} p={[0, 0, 0]} r={[0, 0, 0]} />
      <Disc d={0.87} h={0.04} p={[0, 0, 0]} r={[pi / 2, 0, 0]} c={black} />
      <group ref={ref}>
        {seq(8).map((i) => (
          <group key={i} rotation-z={(i * pi) / 4}>
            <Box p={[0, 0.24, 0.04]} r={[0.3, 0, 0.42]} s={[0.12, 0.32, 0.03]} c={silver} />
          </group>
        ))}
      </group>
      <Disc d={0.25} h={0.11} p={[0, 0, 0.04]} r={[pi / 2, 0, 0]} c={metal} />
    </group>
  );
}
export function ServerRack({ traffic }: { traffic: number }) {
  const { neon, hot } = useContext(Theme);
  const leds = useRef<T.Group>(null!);
  useFrame(({ clock }) => {
    const rate = traffic && performance.now() - traffic < 4000 ? 36 : hot ? 12 : 3;
    leds.current.children.forEach(
      (o, i) => (o.visible = Math.sin(clock.elapsedTime * rate + i * 32.65) > -0.48)
    );
  });
  return (
    <>
      <Box p={[0, 1.44, 0]} s={[1.69, 2.88, 1.43]} b={0.08} c={metal} />
      <Box p={[0, 1.44, 0.712]} s={[1.55, 2.7, 0.06]} c={black} />
      <Fan y={0.83} />
      <Fan y={2.02} />
      {[-1, 1].map((i) => (
        <group key={i} position-x={i * 0.796}>
          <Box p={[0, 1.44, 0.72]} s={[0.072, 2.65, 0.14]} c={silver} />
          <Box p={[0, 1.44, 0.795]} s={[0.025, 2.15, 0.01]} c={neon} l={2} />
        </group>
      ))}
      {seq(7).map((i) => (
        <group key={i} position-y={0.34 + i * 0.36}>
          <Box p={[0, 0, 0.76]} s={[1.43, 0.31, 0.12]} b={0.028} c={i % 2 ? metal : "#354865"} />
          <Box p={[-0.25, 0, 0.828]} s={[0.79, 0.175, 0.02]} c={black} />
          {seq(3).map((k) => (
            <Box
              key={k}
              p={[-0.25, k * 0.05 - 0.05, 0.841]}
              s={[0.7, 0.014, 0.01]}
              c={i === 6 ? neon : silver}
              l={i === 6 ? 2 : 0}
            />
          ))}
        </group>
      ))}
      <group ref={leds}>
        {seq(21).map((i) => (
          <Box
            key={i}
            p={[0.286 + (i % 3) * 0.13, 0.34 + Math.floor(i / 3) * 0.36, 0.83]}
            s={[0.075, 0.07, 0.025]}
            c={i % 4 === 0 ? "#ff8438" : i % 3 ? neon : "#5aff94"}
            l={4}
          />
        ))}
      </group>
      <Row count={12} p={[0, 2.888, 0]} gap={0.104} s={[0.057, 0.018, 0.89]} c={black} />
      <Box p={[0, 2.775, 0.76]} s={[1.24, 0.04, 0.032]} c={neon} l={4} />
    </>
  );
}
function Floating({
  gravity,
  position,
  children,
}: {
  gravity: boolean;
  position: V;
  children: React.ReactNode;
}) {
  const ref = useRef<T.Group>(null!);
  useFrame(({ clock }, dt) => {
    const o = ref.current,
      t = clock.elapsedTime;
    o.position.y = T.MathUtils.damp(o.position.y, gravity ? 0 : 1 + 0.18 * Math.sin(t), 3, dt);
    if (!gravity) {
      o.rotation.y += dt * 0.65;
      o.rotation.x += dt * 0.22;
    } else {
      o.rotation.x = T.MathUtils.damp(o.rotation.x, 0, 5, dt);
      o.rotation.y = T.MathUtils.damp(o.rotation.y, 0, 5, dt);
    }
  });
  return (
    <group position={position}>
      <group ref={ref}>{children}</group>
    </group>
  );
}
export function Workstation({ gravity, focused }: { gravity: boolean; focused: boolean }) {
  const { neon, purple, wire } = useContext(Theme);
  const floating = useRef<T.Group>(null!);
  useFrame(
    ({ clock }) => (floating.current.position.y = 0.065 * Math.sin(clock.elapsedTime * 1.2))
  );
  return (
    <>
      {[-1, 1].map((i) => (
        <group key={i} position-x={1.68 * i}>
          <Box p={[0, 0.52, 0]} s={[0.29, 1.04, 1.17]} b={0.04} />
          <Box p={[0, 0.54, 0.59]} s={[0.065, 0.82, 0.018]} l={2} c={neon} />
        </group>
      ))}
      <Box p={[0, 1.035, 0]} s={[4.21, 0.2, 1.75]} b={0.065} c={black} />
      <Box p={[0, 1.07, 0.876]} s={[3.92, 0.024, 0.01]} c={neon} l={2} />
      <Box p={[0, 1.14, 0]} s={[4.14, 0.044, 1.68]} c={metal} />
      <Box p={[0, 1.45, -0.52]} s={[0.28, 0.7, 0.27]} c={silver} />
      <Box p={[0, 1.18, -0.43]} s={[1.06, 0.06, 0.58]} b={0.03} />
      <group position={[0, 2.44, 4.4]} scale-x={-1}>
        <mesh>
          <cylinderGeometry args={[5.06, 5.06, 1.88, 48, 1, true, pi - 0.413, 0.826]} />
          {wire ? <Mat /> : <meshStandardMaterial color={black} side={T.DoubleSide} />}
        </mesh>
        {!focused && <Screen kind="monitor" p={[0, 0, 0]} width={4} height={1.74} arc={0.8} />}
      </group>
      <Floating gravity={gravity} position={[0, 1.21, 0.435]}>
        <Box p={[0, 0, 0]} s={[1.87, 0.095, 0.59]} b={0.04} c={black} />
        {seq(4).map((i) => (
          <group key={i} position={[0, 0.055, 0.135 * i - 0.2]}>
            <Box p={[0, 0, 0]} s={[1.75, 0.025, 0.102]} l={1.65} c={i === 3 ? purple : neon} />
            <Row count={13} p={[0, 0.025, 0]} gap={0.135} s={[0.119, 0.03, 0.086]} c={metal} />
          </group>
        ))}
      </Floating>
      <Floating gravity={gravity} position={[1.22, 1.25, 0.42]}>
        <Box p={[0, 0, 0]} s={[0.24, 0.15, 0.39]} c={silver} b={0.07} />
      </Floating>
      <group ref={floating} visible={!focused}>
        <group position={[2.1, 2.95, 0.3]} rotation-y={-0.51}>
          <Screen kind="chart" p={[0, 0, 0]} width={1.13} height={1} />
        </group>
        <group position={[-1.82, 2.15, 0.45]} rotation-y={0.63}>
          <Screen kind="code" p={[0, 0, 0]} width={0.97} height={1.19} />
        </group>
      </group>
    </>
  );
}
export function Identity() {
  const { neon } = useContext(Theme);
  const scan = useRef<T.Group>(null!);
  useFrame(({ clock }) => (scan.current.position.y = 1.26 + 0.86 * Math.sin(clock.elapsedTime)));
  return (
    <>
      <Box p={[0, 0.135, 0]} s={[1.55, 0.26, 0.9]} b={0.06} c={black} />
      <Box p={[0, 0.21, 0]} s={[1.48, 0.052, 0.91]} c={neon} l={2} />
      <Box p={[0, 1.28, 0]} s={[1.31, 2.15, 0.28]} c={metal} b={0.065} />
      <Box p={[0, 1.28, 0.17]} s={[1.24, 2.08, 0.13]} c={neon} a={0.21} b={0.05} />
      <Screen kind="id" p={[0, 1.28, 0.245]} width={1.15} height={1.92} />
      <group ref={scan}>
        <Box p={[0, 0, 0.26]} s={[1.15, 0.015, 0.015]} c={neon} l={2} />
      </group>
    </>
  );
}
function Tripod({ height }: { height: number }) {
  return (
    <>
      {seq(3).map((i) => (
        <group key={i} rotation-y={(2 * pi * i) / 3}>
          <Box
            p={[0, height / 2, 0.24]}
            s={[0.076, height * 1.1, 0.084]}
            r={[-Math.atan(0.48 / height), 0, 0]}
            c={silver}
          />
          <Disc p={[0, 0.06, 0.48]} d={0.14} h={0.12} c={black} />
        </group>
      ))}
      <Disc p={[0, height, 0]} d={0.34} h={0.22} c={metal} />
    </>
  );
}
export function Cinema({ gravity }: { gravity: boolean }) {
  const { purple, neon, hot } = useContext(Theme);
  const ref = useRef<T.Group>(null!);
  useFrame((_, dt) => {
    ref.current.rotation.y += dt * 0.65;
    ref.current.rotation.z += dt * 0.4;
  });
  return (
    <>
      <group rotation-y={-0.4}>
        <Tripod height={0.95} />
        <Box p={[0, 1.15, 0]} s={[1, 0.16, 0.86]} c={black} b={0.045} />
        <Box p={[0, 1.54, 0]} s={[1.12, 0.72, 0.82]} b={0.085} c={metal} />
        <Box p={[0, 2, 0]} s={[0.63, 0.24, 0.43]} b={0.04} c={black} />
        <Box p={[-0.57, 1.58, 0.08]} s={[0.18, 0.54, 0.65]} c={black} b={0.035} />
        <Box p={[-0.41, 1.76, 0.42]} s={[0.1, 0.07, 0.028]} c="#ff3020" l={5} />
        <group position={[0.09, 1.53, 0.4]} rotation-x={pi / 2}>
          {seq(6).map((i) => (
            <Disc
              key={i}
              p={[0, 0.065 + i * 0.1, 0]}
              d={i % 2 ? 0.75 : 0.82}
              h={0.11}
              c={i === 3 ? "#ff7133" : i % 2 ? metal : black}
            />
          ))}
          <Ring p={[0, 0.63, 0]} d={0.65} c={purple} w={0.022} />
          <Disc p={[0, 0.63, 0]} d={0.58} h={0.07} c="#2441a4" />
          <Ring p={[0, 0.68, 0]} d={0.42} c={neon} l={1.6} />
          <mesh position-y={0.67} scale={[0.2, 0.075, 0.2]}>
            <sphereGeometry />
            <Mat color="#252868" alpha={0.8} />
          </mesh>
        </group>
      </group>
      <group position={[1.04, 0, -0.29]} rotation={[0, -0.54, 0]}>
        <Tripod height={0.64} />
        <Disc p={[0, 1.13, 0]} d={0.068} h={1.18} c={silver} />
        <group position={[0, 1.94, 0]} rotation-x={0.38}>
          <Disc p={[0, 0, 0]} r={[pi / 2, 0, 0]} d={0.4} top={1.03} h={0.44} n={8} c={black} />
          <Disc
            p={[0, 0, 0.23]}
            r={[pi / 2, 0, 0]}
            d={0.94}
            h={0.025}
            n={8}
            c={hot ? "#ff8230" : "#fff1dc"}
            l={2}
          />
        </group>
      </group>
      <Floating position={[-0.95, 1.44, 0]} gravity={gravity}>
        <group ref={ref}>
          <mesh>
            <octahedronGeometry args={[0.28]} />
            <Mat color={purple} lit={1.7} />
          </mesh>
          <Ring p={[0, 0, 0]} d={0.72} r={[0, 0, 0]} c={purple} />
        </group>
      </Floating>
    </>
  );
}
function vertices() {
  const geometry = new T.IcosahedronGeometry(0.9);
  const attribute = geometry.attributes.position;
  const unique = new Map<string, T.Vector3>();
  for (let i = 0; i < attribute.count; i++) {
    const point = new T.Vector3().fromBufferAttribute(attribute, i);
    unique.set(point.toArray().join(), point);
  }
  geometry.dispose();
  return [...unique.values()];
}
const home = vertices();
export function Crystal() {
  const { neon, purple, wire } = useContext(Theme);
  const cluster = useRef<T.Group>(null!),
    nodes = useRef<T.Group>(null!),
    lines = useRef<T.LineSegments>(null!);
  const atoms = useMemo(() => home.map((p) => ({ p: p.clone(), v: new T.Vector3() })), []);
  const edges = useMemo(
    () =>
      home.flatMap((p, i) =>
        home.flatMap((q, j) => (j > i && p.distanceTo(q) < 1 ? [[i, j]] : []))
      ),
    []
  );
  const coords = useMemo(() => new Float32Array(edges.length * 6), [edges]);
  const uniforms = useMemo(
    () => ({ time: { value: 0 }, tint: { value: new T.Color(purple) } }),
    [purple]
  );
  const force = useMemo(() => new T.Vector3(), []);
  useFrame(({ clock }, dt) => {
    const t = clock.elapsedTime,
      step = Math.min(dt, 0.034);
    uniforms.time.value = t;
    cluster.current.rotation.y = t * 0.24;
    cluster.current.position.y = 1.88 + 0.08 * Math.sin(t * 1.8);
    atoms.forEach(({ p, v }, i) => {
      v.addScaledVector(force.subVectors(home[i], p), 22 * step);
      atoms.forEach((other) => {
        if (other.p === p) return;
        force.subVectors(p, other.p);
        const d = force.length();
        if (d < 0.78) v.addScaledVector(force.normalize(), (0.78 - d) * step * 35);
      });
      p.addScaledVector(v.multiplyScalar(Math.exp(-2.65 * step)), step);
      nodes.current.children[i].position.copy(p);
    });
    edges.forEach(([i, j], k) => {
      atoms[i].p.toArray(coords, k * 6);
      atoms[j].p.toArray(coords, k * 6 + 3);
    });
    lines.current.geometry.attributes.position.needsUpdate = true;
  });
  return (
    <>
      <Disc p={[0, 0.12, 0]} h={0.24} d={2.09} n={12} c={black} />
      <Disc p={[0, 0.29, 0]} h={0.16} d={1.86} n={12} />
      {[1.89, 1.5, 0.91].map((d, i) => (
        <Ring key={i} p={[0, i ? 0.39 : 0.25, 0]} d={d} w={0.026} c={i === 1 ? neon : purple} />
      ))}
      <Disc p={[0, 0.92, 0]} d={0.59} top={1.57} h={1.1} c={purple} l={1} a={0.1} />
      <group ref={cluster} rotation-z={0.28}>
        <lineSegments ref={lines} frustumCulled={false}>
          <bufferGeometry>
            <bufferAttribute attach="attributes-position" args={[coords, 3]} />
          </bufferGeometry>
          <lineBasicMaterial color={new T.Color(purple).multiplyScalar(4)} />
        </lineSegments>
        <group ref={nodes}>
          {atoms.map((atom, i) => (
            <mesh
              key={i}
              onClick={(e) => {
                if (e.delta < 5) {
                  e.stopPropagation();
                  atom.v.copy(home[i]).multiplyScalar(8).y += 4;
                }
              }}
            >
              <sphereGeometry args={[0.114, 16, 12]} />
              <Mat color={i % 3 ? purple : neon} lit={4} />
            </mesh>
          ))}
        </group>
        <mesh>
          <icosahedronGeometry args={[0.56, 1]} />
          <shaderMaterial
            wireframe
            transparent
            uniforms={uniforms}
            vertexShader="uniform float time;void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(position*(1.+.09*sin(time*3.+position.y*5.)),1.);}"
            fragmentShader="uniform vec3 tint;void main(){gl_FragColor=vec4(tint*2.8,.78);}"
          />
        </mesh>
        <mesh>
          <icosahedronGeometry args={[0.31]} />
          <Mat color={wire ? neon : "#efdfff"} lit={3} />
        </mesh>
        {[-1, 1].map((i) => (
          <Ring
            key={i}
            p={[0, 0, 0]}
            r={[1.2, i * 0.9, i * 0.8]}
            d={2.38}
            w={0.009}
            c={i === 1 ? purple : neon}
            l={1.8}
          />
        ))}
      </group>
    </>
  );
}
