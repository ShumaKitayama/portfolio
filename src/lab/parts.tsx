import { useLayoutEffect, useRef, createContext, useContext, useMemo, useEffect } from "react";
import * as T from "three";
import { RoundedBox } from "@react-three/drei";
export type V = [number, number, number];
export const pi = Math.PI;
export const seq = (n: number) => Array.from({ length: n }, (_, i) => i);
export const Theme = createContext({ neon: "#36eeff", purple: "#ad70ff", wire: false, hot: false });
export const metal = "#253651",
  black = "#080e1c",
  silver = "#7990ad";
export function Mat({
  color = metal,
  lit = 0,
  alpha = 1,
}: {
  color?: string;
  lit?: number;
  alpha?: number;
}) {
  const { wire, neon } = useContext(Theme);
  if (wire)
    return (
      <meshBasicMaterial
        key="blueprint"
        wireframe
        color={neon}
        transparent
        opacity={0.15}
        depthWrite={false}
      />
    );
  if (lit)
    return (
      <meshBasicMaterial
        key="lit"
        color={new T.Color(color).multiplyScalar(lit)}
        transparent={alpha < 1}
        opacity={alpha}
        toneMapped={false}
      />
    );
  return (
    <meshStandardMaterial
      metalness={0.56}
      roughness={0.33}
      color={color}
      transparent={alpha < 1}
      opacity={alpha}
    />
  );
}
type Part = { p: V; r?: V; c?: string; l?: number; a?: number };
export function Box({ p, s, r, c, l, a, b = 0 }: Part & { s: V; b?: number }) {
  const material = <Mat color={c} lit={l} alpha={a} />;
  return b ? (
    <RoundedBox position={p} rotation={r} args={s} radius={b} smoothness={1}>
      {material}
    </RoundedBox>
  ) : (
    <mesh position={p} rotation={r}>
      <boxGeometry args={s} />
      {material}
    </mesh>
  );
}
export function Disc({
  p,
  r,
  c,
  l,
  a,
  d,
  h,
  top,
  n = 32,
}: Part & { d: number; h: number; top?: number; n?: number }) {
  return (
    <mesh position={p} rotation={r}>
      <cylinderGeometry args={[(top ?? d) / 2, d / 2, h, n]} />
      <Mat color={c} lit={l} alpha={a} />
    </mesh>
  );
}
export function Ring({
  p,
  r = [pi / 2, 0, 0],
  c,
  l = 3,
  a,
  d,
  w = 0.012,
}: Part & { d: number; w?: number }) {
  return (
    <mesh position={p} rotation={r}>
      <torusGeometry args={[d / 2, w, 6, 64]} />
      <Mat color={c} lit={l} alpha={a} />
    </mesh>
  );
}
export function usePaint(draw: (g: CanvasRenderingContext2D) => void, w: number, h: number) {
  const texture = useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    draw(canvas.getContext("2d")!);
    const map = new T.CanvasTexture(canvas);
    map.colorSpace = T.SRGBColorSpace;
    map.anisotropy = 4;
    return map;
  }, [draw, w, h]);
  useEffect(() => () => texture.dispose(), [texture]);
  return texture;
}
function gradient(g: CanvasRenderingContext2D) {
  const glow = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  glow.addColorStop(0, "#fff");
  glow.addColorStop(0.36, "#ffffff66");
  glow.addColorStop(1, "#ffffff00");
  g.fillStyle = glow;
  g.fillRect(0, 0, 128, 128);
}
export function Pool({ p, c, d, a = 0.4 }: Part & { d: number }) {
  const map = usePaint(gradient, 128, 128);
  return (
    <mesh rotation={[-pi / 2, 0, 0]} position={p}>
      <planeGeometry args={[d, d]} />
      <meshBasicMaterial
        map={map}
        color={c}
        transparent
        opacity={a}
        depthWrite={false}
        blending={T.AdditiveBlending}
      />
    </mesh>
  );
}

// Equal spacing lets a whole bank of keys or vents share a draw call.
export function Row({
  p,
  s,
  count,
  gap,
  angle = 0,
  c,
}: {
  p: V;
  s: V;
  count: number;
  gap: number;
  angle?: number;
  c: string;
}) {
  const mesh = useRef<T.InstancedMesh>(null!);
  useLayoutEffect(() => {
    const transform = new T.Matrix4().makeRotationZ(angle);
    for (let i = 0; i < count; i++)
      mesh.current.setMatrixAt(i, transform.setPosition((i - (count - 1) / 2) * gap, 0, 0));
    mesh.current.instanceMatrix.needsUpdate = true;
    mesh.current.computeBoundingSphere();
  }, [count, gap, angle]);
  return (
    <instancedMesh position={p} ref={mesh} args={[undefined, undefined, count]}>
      <boxGeometry args={s} />
      <Mat color={c} />
    </instancedMesh>
  );
}
