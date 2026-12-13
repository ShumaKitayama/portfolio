import { useContext, useCallback } from "react";
import * as T from "three";
import { Theme, usePaint, type V } from "./parts";
type Kind = "monitor" | "id" | "chart" | "code" | "plate";
export function Screen({
  kind,
  p,
  width,
  height,
  arc = 0,
}: {
  kind: Kind;
  p: V;
  width: number;
  height: number;
  arc?: number;
}) {
  const { neon, purple, wire } = useContext(Theme);
  const w = kind === "monitor" ? 1280 : 512,
    h = kind === "id" ? 850 : 512;
  const paint = useCallback(
    (g: CanvasRenderingContext2D) => {
      const line = (x: number, y: number, X: number, Y: number, c = neon, size = 2) => {
        g.beginPath();
        g.moveTo(x, y);
        g.lineTo(X, Y);
        g.strokeStyle = c;
        g.lineWidth = size;
        g.stroke();
      };
      const text = (s: string, x: number, y: number, size = 20) => {
        g.fillStyle = "#edffff";
        g.font = "bold " + size + "px monospace";
        g.fillText(s, x, y);
      };
      const bg = g.createLinearGradient(0, 0, w, h);
      bg.addColorStop(0, "#0d1531");
      bg.addColorStop(0.65, neon + "40");
      bg.addColorStop(1, "#16132e");
      g.fillStyle = "#061027";
      g.fillRect(0, 0, w, h);
      g.fillStyle = bg;
      g.fillRect(0, 0, w, h);
      for (let i = 0; i < w; i += 32) line(i, 0, i, h, neon + "28", 1);
      for (let i = 0; i < h; i += 32) line(0, i, w, i, neon + "28", 1);
      g.strokeStyle = neon;
      g.lineWidth = 7;
      g.strokeRect(4, 4, w - 8, h - 8);
      if (kind === "plate") {
        text("SK // LAB", 36, 230, 76);
        text("GRAVITY OFF", 45, 325, 48);
        return;
      }
      text(
        kind === "id"
          ? "ID  //  01"
          : kind === "chart"
            ? "SYS.METRICS"
            : kind === "monitor"
              ? "SK   /   WORKSPACE"
              : " >_  terminal",
        32,
        53,
        26
      );
      for (let i = 0; i < 3; i++)
        line(w - 48 - i * 27, 42, w - 34 - i * 27, 42, i ? neon : purple, 13);
      line(20, 78, w - 20, 78, neon + "aa");
      g.shadowColor = neon;
      g.shadowBlur = 10;
      if (kind === "id") {
        g.strokeStyle = neon;
        g.lineWidth = 12;
        g.beginPath();
        g.arc(256, 270, 75, 0, Math.PI * 2);
        g.stroke();
        g.beginPath();
        g.arc(256, 521, 144, Math.PI, 2 * Math.PI);
        g.closePath();
        g.stroke();
        text("KITAYAMA", 72, 640, 73);
        text("S H U M A", 127, 698, 44);
        for (let i = 0; i < 60; i++) line(49 + i * 7, 744, 49 + i * 7, 800, neon, 2 + (i % 5));
        return;
      }
      if (kind === "monitor") {
        // Perspective height field
        function point(i: number, j: number) {
          const x = (i - 44) / 14,
            z = j / 10;
          const y =
            Math.exp(-0.75 * (x * x + z * z)) * (1 + 0.16 * Math.sin(6 * x + 3 * z)) +
            0.35 * Math.exp(-((x + 1.6) ** 2 + (z - 0.5) ** 2)) +
            0.1 * Math.sin(3 * x + z) * Math.cos(z * 4);
          return [644 + x * (142 + j * 2), 332 + j * 6 - y * 205] as const;
        }
        g.shadowBlur = 4;
        for (let j = -19; j < 21; j++) {
          g.beginPath();
          for (let i = 0; i <= 88; i++) {
            const [x, y] = point(i, j);
            g.lineTo(x, y);
          }
          g.strokeStyle = j < 12 ? neon : purple;
          g.lineWidth = 1.8;
          g.stroke();
          g.lineTo(1260, 507);
          g.lineTo(20, 507);
          g.fillStyle = "#05193966";
          g.fill();
          for (let i = 0; i <= 88; i += 2)
            line(...point(i, j), ...point(i, j + 1), neon + "99", 1.4);
        }
      }
      if (kind !== "chart") {
        for (let i = 0; i < 19; i++) {
          let x = kind === "monitor" ? 30 : 42 + (i % 4) * 19;
          for (let j = 0; j < 3; j++) {
            const end = x + 12 + (((i + 4) * (j + 7) * 11) % (kind === "monitor" ? 47 : 82));
            line(x, 113 + i * 19, end, 113 + i * 19, [neon, purple, "#bfeaff"][(i + j) % 3], 7);
            x = end + 10;
          }
        }
      }
      if (kind !== "code") {
        const x = w - 192;
        for (let i = 0; i < 3; i++) {
          g.beginPath();
          g.arc(x + 86, 169, 66 - i * 14, i, 5 + i);
          g.strokeStyle = i === 1 ? purple : neon;
          g.lineWidth = 8;
          g.stroke();
        }
        for (let i = 0; i < 23; i++)
          line(
            x + i * 7,
            435,
            x + i * 7,
            390 - 52 * Math.sin(i * 0.6) - i * 3,
            i % 3 ? neon : purple,
            4
          );
        if (kind === "chart") {
          for (let i = 0; i < 35; i++)
            line(37 + i * 7, 435, 37 + i * 7, 285 + 85 * Math.sin(i * 0.29) * Math.cos(i), neon, 5);
        }
      }
    },
    [neon, purple, w, h, kind]
  );
  const map = usePaint(paint, w, h);
  if (wire) return null;
  return (
    <mesh position={p}>
      {arc ? (
        <cylinderGeometry
          args={[width / arc, width / arc, height, 48, 1, true, Math.PI - arc / 2, arc]}
        />
      ) : (
        <planeGeometry args={[width, height]} />
      )}
      <meshBasicMaterial
        side={T.DoubleSide}
        map={map}
        transparent
        opacity={kind === "monitor" ? 1 : 0.84}
        color={[1.65, 1.65, 1.65]}
      />
    </mesh>
  );
}
