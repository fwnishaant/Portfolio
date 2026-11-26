"use client";

import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";
import { site } from "@/content/site";
import type { SiteContent } from "@/content/types";
import { makeGlowTexture } from "./CoreNode";
import { scrollState } from "./scrollStore";

type Panel = SiteContent["medflowPanels"][number];

const W = 640;
const H = 400;

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

/**
 * Draws an abstract dashboard card (skeleton UI, no invented numbers) in the site palette.
 * Only the module title is real text.
 */
function drawPanel(panel: Panel): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d")!;
  roundRect(ctx, 4, 4, W - 8, H - 8, 30);
  const bg = ctx.createLinearGradient(0, 0, W, H);
  bg.addColorStop(0, "rgba(16,24,52,0.96)");
  bg.addColorStop(1, "rgba(8,12,28,0.96)");
  ctx.fillStyle = bg;
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = "rgba(34,211,238,0.45)";
  ctx.stroke();

  ctx.fillStyle = "#E6EDF7";
  ctx.font = "600 30px ui-sans-serif, system-ui, sans-serif";
  ctx.fillText(panel.title, 36, 62);
  ["#F43F5E", "#FBBF24", "#34D399"].forEach((c, i) => {
    ctx.fillStyle = c;
    ctx.globalAlpha = 0.7;
    ctx.beginPath();
    ctx.arc(W - 46 - i * 22, 52, 6, 0, Math.PI * 2);
    ctx.fill();
  });
  ctx.globalAlpha = 1;

  const bar = (x: number, y: number, w: number, h: number, color: string, a = 1) => {
    ctx.globalAlpha = a;
    ctx.fillStyle = color;
    roundRect(ctx, x, y, w, h, Math.min(8, h / 2));
    ctx.fill();
    ctx.globalAlpha = 1;
  };

  if (panel.kind === "stats") {
    for (let i = 0; i < 3; i++) {
      const x = 36 + i * 196;
      bar(x, 100, 176, 110, "#1C2540", 0.9);
      bar(x + 20, 124, 70, 10, "#8A94A7", 0.6);
      bar(x + 20, 150, 110, 26, i === 1 ? "#8B5CF6" : "#22D3EE", 0.9);
    }
    for (let i = 0; i < 4; i++) bar(36, 236 + i * 34, 560 - i * 70, 14, "#2A3866");
  } else if (panel.kind === "table") {
    bar(36, 100, 568, 34, "#1C2540");
    for (let r = 0; r < 6; r++) {
      const y = 150 + r * 38;
      bar(52, y, 120, 12, "#8A94A7", 0.55);
      bar(200, y, 160, 12, "#2A3866");
      bar(390, y, 90, 12, "#2A3866");
      bar(510, y - 4, 74, 20, r % 3 === 0 ? "#34D399" : "#22D3EE", 0.75);
    }
  } else if (panel.kind === "chart") {
    const heights = [0.35, 0.55, 0.42, 0.7, 0.6, 0.85, 0.66, 0.92, 0.74];
    heights.forEach((h, i) => {
      const bh = h * 230;
      const grad = ctx.createLinearGradient(0, 340 - bh, 0, 340);
      grad.addColorStop(0, "#22D3EE");
      grad.addColorStop(1, "rgba(139,92,246,0.35)");
      ctx.fillStyle = grad;
      roundRect(ctx, 48 + i * 62, 340 - bh, 38, bh, 8);
      ctx.fill();
    });
    bar(36, 352, 568, 2, "#2A3866");
  } else {
    const boxes: [number, number][] = [[60, 130], [260, 110], [460, 140], [170, 270], [390, 280]];
    ctx.strokeStyle = "rgba(34,211,238,0.55)";
    ctx.lineWidth = 3;
    [[0, 1], [1, 2], [1, 3], [3, 4], [2, 4]].forEach(([a, b]) => {
      ctx.beginPath();
      ctx.moveTo(boxes[a][0] + 60, boxes[a][1] + 24);
      ctx.lineTo(boxes[b][0] + 60, boxes[b][1] + 24);
      ctx.stroke();
    });
    boxes.forEach(([x, y], i) => {
      bar(x, y, 120, 48, i === 1 ? "#8B5CF6" : "#1C2540");
      ctx.strokeStyle = "rgba(34,211,238,0.6)";
      roundRect(ctx, x, y, 120, 48, 10);
      ctx.stroke();
    });
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

const LAYOUT: { position: [number, number, number]; rotation: [number, number, number] }[] = [
  { position: [-1.6, 1.35, 0.6], rotation: [0.02, 0.32, -0.03] },
  { position: [1.7, 0.85, -0.8], rotation: [-0.03, -0.28, 0.02] },
  { position: [-1.2, -1.4, -0.4], rotation: [0.04, 0.22, 0.02] },
  { position: [1.9, -1.75, 0.5], rotation: [0.01, -0.34, -0.02] },
];

/** MedFlow as a fan of floating glass dashboard cards beside the section text. */
export function MedflowPanels() {
  const glow = useMemo(() => makeGlowTexture(), []);
  const textures = useMemo(() => site.medflowPanels.map(drawPanel), []);
  const refs = useRef<(THREE.Group | null)[]>([]);

  useFrame((state) => {
    const t = scrollState.reducedMotion ? 0 : state.clock.elapsedTime;
    refs.current.forEach((g, i) => {
      if (!g) return;
      g.position.y = LAYOUT[i].position[1] + Math.sin(t * 0.6 + i * 1.3) * 0.12;
      g.rotation.y = LAYOUT[i].rotation[1] + Math.sin(t * 0.4 + i) * 0.04;
    });
  });

  return (
    <group position={[18, -55, 0]}>
      <sprite scale={[14, 10, 1]} position={[0, 0, -2]}>
        <spriteMaterial map={glow} color="#22D3EE" transparent opacity={0.12} depthWrite={false} blending={THREE.AdditiveBlending} />
      </sprite>
      {textures.map((tex, i) => (
        <group
          key={site.medflowPanels[i].title}
          ref={(g) => {
            refs.current[i] = g;
          }}
          position={LAYOUT[i].position}
          rotation={LAYOUT[i].rotation}
        >
          <mesh>
            <planeGeometry args={[3.2, 2]} />
            <meshBasicMaterial map={tex} transparent toneMapped={false} side={THREE.DoubleSide} />
          </mesh>
        </group>
      ))}
    </group>
  );
}
