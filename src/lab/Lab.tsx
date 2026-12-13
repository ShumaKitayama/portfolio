import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { CameraControls, Grid, Html, Sparkles } from "@react-three/drei";
import { Bloom, Vignette, Noise, EffectComposer } from "@react-three/postprocessing";
import { useContext, useEffect, useLayoutEffect, useMemo, useRef } from "react";
import * as T from "three";
import { ids, sections, type LabProps, type Section } from "../core";
import { Theme, Pool, type V, pi } from "./parts";
import { Room } from "./Room";
import { Terminal } from "../components/Terminal";
import { Deck } from "./Deck";
import { Cinema, Crystal, Identity, ServerRack, Workstation } from "./Objects";

const layout: Record<Section, { p: V; yaw: number; h: number }> = {
  infra: { p: [-3.27, 0, -0.54], yaw: 0.86, h: 2.88 },
  projects: { p: [-0.44, 0, -1.78], yaw: 0.54, h: 3.42 },
  research: { p: [3.19, 0, -1.15], yaw: 0, h: 3.08 },
  creative: { p: [1.44, 0, 1.72], yaw: 0.34, h: 2.53 },
  about: { p: [-2.96, 0, 1.99], yaw: 0.66, h: 2.4 },
};
const turn = -0.42;
function Station({ id, lab }: { id: Section; lab: LabProps }) {
  const { p, yaw, h } = layout[id];
  const { neon, purple } = useContext(Theme);
  const group = useRef<T.Group>(null!);
  const keyLight = useRef<T.PointLight>(null!);
  const height = useThree((s) => s.size.height);
  const active = lab.hover === id && !lab.photo && !lab.selected;
  const color = id === "research" || id === "creative" ? purple : neon;
  useFrame(({ clock }, dt) => {
    if (keyLight.current) keyLight.current.intensity *= Math.exp(-dt * 10);
    if (lab.selected === id) {
      group.current.position.y = 0.02;
      return;
    }
    group.current.position.y = T.MathUtils.damp(
      group.current.position.y,
      active ? 0.18 : 0.018 + 0.016 * Math.sin(clock.elapsedTime * 1.4 + p[0]),
      8,
      dt
    );
  });
  return (
    <group position={p} rotation-y={yaw}>
      <Pool p={[0, 0.027, 0]} c={color} d={id === "projects" ? 5 : 3.3} a={active ? 0.85 : 0.29} />
      <pointLight
        color={color}
        position={[0, 0.64, 0.79]}
        intensity={active ? 6 : 1.8}
        distance={3}
      />
      <group
        ref={group}
        onPointerOver={(e) => {
          if (!lab.photo && !lab.selected) {
            e.stopPropagation();
            lab.highlight(id);
          }
        }}
        onPointerOut={() => {
          if (lab.hover === id) lab.highlight(null);
        }}
        onClick={(e) => {
          e.stopPropagation();
          if (!lab.photo && e.delta < 5 && lab.selected !== id)
            lab.select(lab.selected ? null : id);
        }}
      >
        {id === "infra" ? (
          <ServerRack traffic={lab.traffic} />
        ) : id === "projects" ? (
          <>
            <pointLight
              ref={keyLight}
              position={[0, 1.54, 0.45]}
              color={neon}
              distance={1.35}
              intensity={0}
            />
            <Workstation gravity={lab.gravity} focused={lab.selected === "projects"} />
            {lab.selected === "projects" && (
              <Html
                center
                position={[0, 2.44, -0.07]}
                distanceFactor={(height * 3.95) / 600}
                zIndexRange={[5, 4]}
              >
                <Terminal
                  pulse={() => {
                    keyLight.current.intensity = 1.8;
                  }}
                  mode={lab.setMode}
                  gravity={lab.setGravity}
                />
              </Html>
            )}
          </>
        ) : id === "creative" ? (
          <Cinema gravity={lab.gravity} />
        ) : id === "about" ? (
          <Identity />
        ) : (
          <Crystal />
        )}
        {active && (
          <Html center position={[0, h + 0.45, 0]} pointerEvents="none" zIndexRange={[4, 1]}>
            <span className="label">{sections[id]}</span>
          </Html>
        )}
      </group>
    </group>
  );
}
function Rig({ lab }: { lab: LabProps }) {
  const controls = useRef<CameraControls>(null!);
  const { width, height } = useThree((s) => s.size);
  const gl = useThree((s) => s.gl);
  const { selected, reset, angle, photo } = lab;
  const first = useRef(true);
  const previous = useRef<{
    width: number;
    height: number;
    eye: T.Vector3;
    center: T.Vector3;
  } | null>(null);
  useEffect(() => {
    const lost = (e: Event) => {
      e.preventDefault();
      lab.failed();
    };
    gl.domElement.addEventListener("webglcontextlost", lost);
    return () => gl.domElement.removeEventListener("webglcontextlost", lost);
  }, [gl, lab.failed]);
  useLayoutEffect(() => {
    const camera = controls.current;
    if (selected && !previous.current)
      previous.current = {
        width,
        height,
        eye: camera.getPosition(new T.Vector3(), false),
        center: camera.getTarget(new T.Vector3(), false),
      };
    if (!selected && previous.current) {
      const { eye, center, width: oldWidth, height: oldHeight } = previous.current;
      previous.current = null;
      if (!photo && oldWidth === width && oldHeight === height) {
        void camera.setLookAt(...eye.toArray(), ...center.toArray(), true);
        return;
      }
    }
    const aspect = width / height,
      small = width <= 760;
    const dist = Math.max(
      height < 560 ? 19 : 17.65 + Math.max(0, 820 - height) * 0.008,
      18.6 / aspect
    );
    const target = new T.Vector3(0, small ? 0.48 : 0, 0);
    let azimuth = photo ? (angle * pi) / 180 : 0,
      elevation = 0.46,
      d = dist;
    if (selected) {
      const { p, h, yaw } = layout[selected];
      target.set(...p).applyAxisAngle(new T.Vector3(0, 1, 0), turn);
      target.y = h * 0.52;
      azimuth = turn + yaw + (selected === "infra" ? -0.58 : 0.17);
      elevation = selected === "projects" ? 0.54 : 0.33;
      const span = selected === "projects" ? 4.9 : 4.6;
      d = Math.max(small ? 14 : 8.6, span / (0.61 * (small ? aspect : (width - 440) / height)));
      if (selected === "projects") {
        target.y = small ? 2.44 : 2.15;
        elevation = small ? 0.52 : 0.23;
        azimuth = turn + yaw;
        d = Math.max(small ? 8 : 7.8, span / (0.65 * (small ? aspect : (width - 440) / height)));
      }
    }
    const offset = new T.Vector3().setFromSphericalCoords(d, pi / 2 - elevation, azimuth);
    const shift = selected
      ? small
        ? new T.Vector3(0, -d * 0.167, 0)
        : new T.Vector3((d * 0.32 * 452) / height, 0, 0)
      : new T.Vector3();
    shift
      .applyAxisAngle(new T.Vector3(1, 0, 0), -elevation)
      .applyAxisAngle(new T.Vector3(0, 1, 0), azimuth);
    target.add(shift);
    offset.add(target);
    camera.maxDistance = dist * 1.6;
    camera.normalizeRotations();
    void camera.setLookAt(...offset.toArray(), ...target.toArray(), !first.current);
    first.current = false;
  }, [width, height, selected, reset, angle, photo]);
  return (
    <CameraControls
      ref={controls}
      enabled={!selected}
      minDistance={7}
      minPolarAngle={0.18}
      maxPolarAngle={pi - 0.22}
      smoothTime={0.38}
      mouseButtons={{ left: 1, right: 0, middle: 0, wheel: 16 }}
      touches={{ one: 64, two: 1024, three: 0 }}
    />
  );
}
function Dust({ gravity }: { gravity: boolean }) {
  const g = useRef<T.Group>(null!);
  const { hot, neon } = useContext(Theme);
  useFrame((_, dt) => {
    g.current.position.y = T.MathUtils.damp(g.current.position.y, gravity ? 0 : 2, 1, dt);
    g.current.rotation.y += dt * (gravity ? 0.009 : 0.13) * (hot ? 5 : 1);
  });
  return (
    <group ref={g}>
      <Sparkles
        count={285}
        size={2.1}
        speed={hot ? 3 : 0.28}
        color={neon}
        scale={[31, 16, 17]}
        opacity={0.68}
      />
      <Sparkles count={130} size={2.7} speed={hot ? 4 : 0.4} scale={[28, 18, 15]} opacity={0.55} />
    </group>
  );
}
function World({ lab }: { lab: LabProps }) {
  const { hot, neon, purple, wire } = useContext(Theme);
  const temp = new T.Color("#ff8939").lerp(new T.Color("#8cceff"), (lab.temperature - 2500) / 6500);
  return (
    <>
      <Rig lab={lab} />
      <mesh frustumCulled={false} renderOrder={-100}>
        <planeGeometry args={[2, 2]} />
        <shaderMaterial
          depthWrite={false}
          depthTest={false}
          uniforms={{ hot: { value: hot } }}
          vertexShader="varying vec2 coord;void main(){coord=uv;gl_Position=vec4(position.xy,1.,1.);}"
          fragmentShader={`varying vec2 coord;
 uniform bool hot;
 void main(){
 float r=length((coord-vec2(.5,.54))*vec2(1.,.86));
 vec3 halo=hot?vec3(.11,.013,.004):vec3(.008,.038,.126);
 gl_FragColor=vec4(vec3(.0024,.0037,.008)+halo*exp(-16.*r*r),1.);
 }`}
        />
      </mesh>
      <fog attach="fog" args={["#070c19", 35, 80]} />
      <hemisphereLight args={["#b9d7ff", "#20335a", 1.43]} />
      <directionalLight
        position={[-5, 8, 4]}
        intensity={lab.photo ? 5 : 2.6}
        color={lab.photo ? temp : hot ? "#ff7549" : "#e1f3ff"}
      />
      <directionalLight position={[5, 4, -5]} intensity={4} color={purple} />
      <pointLight position={[-4, 4, -3]} intensity={25} color={neon} />
      <group rotation-y={turn}>
        <Deck traffic={lab.traffic} cycle={lab.cycle} />
        {ids.map((id) => (
          <Station key={id} id={id} lab={lab} />
        ))}
      </group>
      <Dust gravity={lab.gravity} />
      <Room />
      <Grid
        visible={wire}
        position={[0, -2, 0]}
        args={[100, 100]}
        cellSize={0.86}
        sectionSize={4.3}
        cellColor={wire ? neon : "#193965"}
        sectionColor={wire ? neon : "#225289"}
        cellThickness={wire ? 0.85 : 0.45}
        sectionThickness={wire ? 1.4 : 0.65}
        fadeDistance={wire ? 40 : 24}
        fadeStrength={1.8}
        side={T.DoubleSide}
      />
      <EffectComposer multisampling={2}>
        <Bloom mipmapBlur intensity={0.87} luminanceThreshold={0.92} radius={0.65} />
        <Vignette offset={0.26} darkness={0.54} />
        <Noise opacity={0.008} />
      </EffectComposer>
    </>
  );
}
export default function Lab(lab: LabProps) {
  const theme = useMemo(
    () => ({
      hot: lab.mode === "overclock",
      wire: lab.mode === "blueprint",
      neon: lab.mode === "overclock" ? "#ff301b" : "#22eaff",
      purple:
        lab.mode === "overclock" ? "#ff9419" : lab.mode === "blueprint" ? "#22eaff" : "#a560ff",
    }),
    [lab.mode]
  );
  return (
    <div className="scene" style={{ cursor: lab.hover ? "pointer" : "grab" }}>
      <Canvas
        frameloop={lab.paused ? "never" : "always"}
        dpr={[1, 2]}
        gl={{
          alpha: false,
          antialias: false,
          preserveDrawingBuffer: true,
          toneMapping: T.NoToneMapping,
        }}
        camera={{ fov: 36, near: 0.1, far: 110, position: [0, 8, 14] }}
        onPointerMissed={() => {
          if (lab.selected) lab.select(null);
        }}
      >
        <Theme.Provider value={theme}>
          <World lab={lab} />
        </Theme.Provider>
      </Canvas>
    </div>
  );
}
