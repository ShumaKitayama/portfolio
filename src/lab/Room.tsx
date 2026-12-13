import { useCallback, useContext } from "react";
import { Theme, usePaint, pi, seq } from "./parts";

// Single-sided panels allow the orbit camera to pass outside the room.
export function Room() {
  const { hot, wire } = useContext(Theme);
  const accent = hot ? "#ff713d" : "#3aceff";
  const panel = useCallback(
    (g: CanvasRenderingContext2D) => {
      const rect = (x: number, y: number, w: number, h: number, c: string) => {
        g.fillStyle = c;
        g.fillRect(x, y, w, h);
      };
      const strip = (x: number, y: number, w: number, h: number, c: string) => {
        g.shadowColor = c;
        g.shadowBlur = 24;
        rect(x, y, w, h, c);
        g.shadowBlur = 0;
      };
      const wall = g.createLinearGradient(0, 0, 0, 1024);
      wall.addColorStop(0, "#060912");
      wall.addColorStop(0.5, hot ? "#251519" : "#142844");
      wall.addColorStop(1, "#070e1a");
      g.fillStyle = wall;
      g.fillRect(0, 0, 1024, 1024);
      const edge = hot ? "#502820" : "#213953";
      for (let i = 0; i < 8; i++) {
        rect(i * 128, 0, 3, 1024, "#050b16");
        rect(i * 128 + 3, 0, 1, 1024, edge);
      }
      for (const y of [246, 293, 779, 926]) {
        rect(0, y, 1024, 14, "#050b14");
        rect(0, y, 1024, 2, edge);
      }
      // Recessed glass service bays with equipment shelves.
      for (const x of [72, 702]) {
        rect(x - 9, 338, 259, 424, edge);
        rect(x - 6, 341, 253, 418, "#050911");
        for (let j = 0; j < 7; j++) {
          const y = 360 + j * 55;
          rect(x + 7, y, 225, 49, "#0e1d31");
          rect(x + 7, y, 225, 2, edge);
          for (let k = 0; k < 14; k++) rect(x + 19 + k * 9, y + 9, 4, 30, "#070d19");
          for (let k = 0; k < 4; k++)
            if ((j + k) % 3) strip(x + 165 + k * 13, y + 17, 7, 5, k === 1 ? "#e98c49" : accent);
        }
        const glass = g.createLinearGradient(x, 0, x + 240, 0);
        glass.addColorStop(0, "#649ce02e");
        glass.addColorStop(0.45, "#1c46752a");
        glass.addColorStop(1, "#080d1655");
        g.fillStyle = glass;
        g.fillRect(x, 345, 240, 405);
      }
      rect(349, 314, 326, 455, "#070c18");
      for (let i = 0; i < 2; i++) {
        const x = 356 + i * 158;
        rect(x, 321, 154, 441, hot ? "#27171b" : "#182b42");
        rect(x + 9, 331, 136, 414, "#101c2e");
        rect(x + 12, 376, 130, 92, "#070e1c");
        for (let j = 0; j < 10; j++) rect(x + 16, 382 + 8 * j, 122, 3, edge);
        rect(x + 17, 528, 120, 192, "#0a1423");
      }
      strip(405, 328, 214, 5, accent);
      // Upper cable trays and inset luminaires above the equipment racks.
      for (const y of [82, 106, 130]) {
        rect(0, y, 1024, 19, "#060c16");
        rect(0, y + 2, 1024, 3, edge);
      }
      for (const x of [137, 483, 829]) {
        rect(x, 69, 40, 101, "#070d18");
        rect(x + 4, 69, 32, 101, edge);
      }
      rect(146, 191, 732, 35, "#050b16");
      for (let i = 0; i < 3; i++) strip(160 + i * 240, 202, 224, 8, accent + "ab");
      g.fillStyle = accent + "70";
      g.font = "bold 36px monospace";
      g.fillText("S K", 472, 618);
      g.font = "bold 17px monospace";
      g.fillText("L A B", 488, 658);
      for (let i = 0; i < 2; i++) {
        const x = i * 984;
        rect(x, 0, 40, 1024, "#070d18");
        rect(x + 3, 0, 3, 1024, edge);
        strip(x + 15, 359, 5, 317, accent);
        strip(x + 15, 701, 5, 34, accent);
      }
      for (let i = 0; i < 9; i++) {
        rect(54 + i * 106, 814, 92, 82, "#0d1829");
        for (let k = 0; k < 6; k++) rect(59 + i * 106, 824 + k * 10, 82, 5, "#070d17");
      }
      strip(0, 949, 1024, 4, accent);
    },
    [hot, accent]
  );
  const floor = useCallback(
    (g: CanvasRenderingContext2D) => {
      const size = 1536;
      g.translate(size / 2, size / 2);
      const halo = g.createRadialGradient(0, 0, 0, 0, 0, 750);
      halo.addColorStop(0, "#050b15");
      halo.addColorStop(0.42, hot ? "#36191a" : "#112844");
      halo.addColorStop(1, "#070d19");
      g.fillStyle = halo;
      g.fillRect(-768, -768, size, size);
      for (let i = -8; i <= 8; i++) {
        g.fillStyle = "#718aba26";
        g.fillRect(i * 96, -768, 1, size);
        g.fillRect(-768, i * 96, size, 1);
      }
      const ring = (r: number, w: number, c: string, dash: number[] = []) => {
        g.strokeStyle = c;
        g.lineWidth = w;
        g.setLineDash(dash);
        g.beginPath();
        g.arc(0, 0, r, 0, 2 * pi);
        g.stroke();
      };
      ring(365, 65, "#050e1c");
      ring(397, 2, "#355371");
      ring(335, 2, "#33516e");
      ring(374, 17, "#476a8b", [2, 8]);
      ring(354, 4, accent + "99", [100, 39]);
      ring(313, 1, accent + "77");
      ring(549, 2, "#304867");
      for (let i = 0; i < 16; i++) {
        g.rotate(pi / 8);
        g.fillStyle = "#030912";
        g.fillRect(398, -3, 520, 6);
        g.fillStyle = accent + "88";
        g.fillRect(414, -3, 38, 5);
        g.fillStyle = "#547294";
        g.fillRect(467, -3, 8, 5);
      }
    },
    [hot, accent]
  );
  const walls = usePaint(panel, 1024, 1024),
    base = usePaint(floor, 1536, 1536);
  return (
    <group visible={!wire}>
      {seq(8).map((i) => (
        <group key={i} rotation-y={(pi * (i + 0.5)) / 4}>
          <mesh position={[0, 1.8, -9]}>
            <planeGeometry args={[18 * Math.tan(pi / 8) + 0.015, 8]} />
            <meshBasicMaterial map={walls} color="#b5c4dd" />
          </mesh>
        </group>
      ))}
      <mesh rotation-x={-pi / 2} position-y={-2.2}>
        <planeGeometry args={[21, 21]} />
        <meshBasicMaterial map={base} />
      </mesh>
    </group>
  );
}
