"use client";

import { Line, Text } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { Suspense, useMemo, useRef } from "react";
import * as THREE from "three";
import type { Line2 } from "three-stdlib";
import { EDGES, NODES, storyAt, type NodeId } from "@/lib/antaraStory";
import { makeGlowTexture } from "./CoreNode";
import { useIsMobile } from "./QualityContext";
import { scrollState } from "./scrollStore";

const COLORS = {
  agent: new THREE.Color("#8B5CF6"),
  system: new THREE.Color("#22D3EE"),
  danger: new THREE.Color("#F43F5E"),
  success: new THREE.Color("#34D399"),
  dim: new THREE.Color("#2A3866"),
};
const PULSES_PER_EDGE = 3;
const LABEL_FONT = "/fonts/jetbrains-mono-500.woff";

function curveFor(from: THREE.Vector3, to: THREE.Vector3) {
  const mid = from.clone().add(to).multiplyScalar(0.5);
  const bend = new THREE.Vector3(-(to.y - from.y), to.x - from.x, 0).normalize().multiplyScalar(0.6);
  mid.add(bend).setZ(mid.z + 0.8);
  return new THREE.QuadraticBezierCurve3(from, mid, to);
}

/**
 * ANTARA's five agents plus the shopper, Razorpay and the dashboard, wired as in the repo's
 * architecture diagram. Scroll progress through #antara plays the story: discovery → checkout →
 * payment fails (red) → Recovery agent sends a link → recovered (green) → analytics.
 */
export function AntaraGraph() {
  const isMobile = useIsMobile();
  const glow = useMemo(() => makeGlowTexture(), []);

  const nodePos = useMemo(() => {
    const m = new Map<NodeId, THREE.Vector3>();
    NODES.forEach((n) => m.set(n.id, new THREE.Vector3(...n.position)));
    return m;
  }, []);

  const curves = useMemo(
    () => EDGES.map((e) => ({ ...e, curve: curveFor(nodePos.get(e.from)!, nodePos.get(e.to)!) })),
    [nodePos],
  );
  const curvePoints = useMemo(() => curves.map((c) => c.curve.getPoints(40)), [curves]);

  const group = useRef<THREE.Group>(null);
  const nodeMats = useRef<(THREE.MeshBasicMaterial | null)[]>([]);
  const haloMats = useRef<(THREE.SpriteMaterial | null)[]>([]);
  const haloSprites = useRef<(THREE.Sprite | null)[]>([]);
  const activeLines = useRef<(Line2 | null)[]>([]);
  const pulses = useRef<(THREE.Sprite | null)[]>([]);
  const burst = useRef<THREE.Mesh>(null);
  const burstMat = useRef<THREE.MeshBasicMaterial>(null);
  const energy = useRef(NODES.map(() => 0.3));
  const edgeEnergy = useRef(EDGES.map(() => 0));
  const tmp = useMemo(() => new THREE.Color(), []);

  useFrame((state, delta) => {
    const time = state.clock.elapsedTime;
    const motion = scrollState.reducedMotion ? 0 : 1;
    const { phase, activeEdges, local } = storyAt(scrollState.antaraProgress);
    const k = 1 - Math.exp(-6 * Math.min(delta, 0.1));

    if (group.current) {
      group.current.rotation.y = Math.sin(time * 0.15) * 0.18 * motion;
      group.current.rotation.x = Math.sin(time * 0.11) * 0.05 * motion;
    }

    // Edges: active ones glow cyan (red/green on the Razorpay leg during failure/recovery).
    EDGES.forEach((e, i) => {
      const on = activeEdges.includes(e.id) ? 1 : 0;
      edgeEnergy.current[i] += (on - edgeEnergy.current[i]) * k;
      const line = activeLines.current[i];
      if (line) {
        const mat = line.material;
        mat.opacity = edgeEnergy.current[i] * 0.95;
        mat.color.copy(phase === "recovered" && on ? COLORS.success : COLORS.system);
      }
      for (let j = 0; j < PULSES_PER_EDGE; j++) {
        const sprite = pulses.current[i * PULSES_PER_EDGE + j];
        if (!sprite) continue;
        const u = (time * 0.45 * (motion || 0.0001) + j / PULSES_PER_EDGE) % 1;
        sprite.position.copy(curves[i].curve.getPoint(u));
        const fade = Math.sin(u * Math.PI);
        (sprite.material as THREE.SpriteMaterial).opacity = edgeEnergy.current[i] * fade;
        const s = 0.55 + edgeEnergy.current[i] * 0.35;
        sprite.scale.set(s, s, 1);
      }
    });

    // Nodes: lit when they touch an active edge; Razorpay flashes red on failure, green on recovery.
    NODES.forEach((n, i) => {
      const touched = activeEdges.some((id) => id.startsWith(`${n.id}-`) || id.endsWith(`-${n.id}`));
      const isRzp = n.id === "razorpay";
      const target = touched || (isRzp && phase === "failed") ? 1 : 0.28;
      energy.current[i] += (target - energy.current[i]) * k;
      let base = n.kind === "agent" ? COLORS.agent : COLORS.system;
      if (isRzp && phase === "failed") {
        base = COLORS.danger;
        if (motion) energy.current[i] = 0.55 + 0.45 * (Math.sin(time * 22) > 0 ? 1 : 0.35);
      }
      if (isRzp && phase === "recovered") base = COLORS.success;
      const e = energy.current[i];
      tmp.copy(base).multiplyScalar(0.6 + e * 1.4);
      nodeMats.current[i]?.color.copy(tmp);
      const halo = haloMats.current[i];
      if (halo) {
        halo.color.copy(base);
        halo.opacity = 0.15 + e * 0.75;
      }
      const hs = haloSprites.current[i];
      if (hs) {
        const s = 1.4 + e * 1.4;
        hs.scale.set(s, s, 1);
      }
    });

    // Shock ring around Razorpay when the payment fails, and again when revenue is recovered.
    if (burst.current && burstMat.current) {
      const show = phase === "failed" || phase === "recovered";
      const r = 0.4 + local * 2.2;
      burst.current.scale.setScalar(r);
      burstMat.current.opacity = show ? (1 - local) * 0.9 : 0;
      burstMat.current.color.copy(phase === "failed" ? COLORS.danger : COLORS.success);
    }
  });

  const rzp = nodePos.get("razorpay")!;

  return (
    <group position={[0, -30, 0]} scale={isMobile ? 0.72 : 1}>
      <group ref={group}>
        {curves.map((c, i) => (
          <group key={c.id}>
            <Line points={curvePoints[i]} color={COLORS.dim} lineWidth={1} transparent opacity={0.9} />
            <Line
              ref={(l) => {
                activeLines.current[i] = l as Line2 | null;
              }}
              points={curvePoints[i]}
              color={COLORS.system}
              lineWidth={2.2}
              transparent
              opacity={0}
              toneMapped={false}
            />
            {Array.from({ length: PULSES_PER_EDGE }, (_, j) => (
              <sprite
                key={j}
                ref={(s) => {
                  pulses.current[i * PULSES_PER_EDGE + j] = s;
                }}
              >
                <spriteMaterial
                  map={glow}
                  color="#A5F3FC"
                  transparent
                  opacity={0}
                  depthWrite={false}
                  blending={THREE.AdditiveBlending}
                  toneMapped={false}
                />
              </sprite>
            ))}
          </group>
        ))}

        {NODES.map((n, i) => (
          <group key={n.id} position={n.position}>
            <mesh>
              {n.kind === "agent" ? <icosahedronGeometry args={[0.3, 3]} /> : <octahedronGeometry args={[0.32, 0]} />}
              <meshBasicMaterial
                ref={(m) => {
                  nodeMats.current[i] = m;
                }}
                toneMapped={false}
              />
            </mesh>
            {n.kind === "agent" && (
              <mesh rotation={[Math.PI / 2, 0, 0]}>
                <torusGeometry args={[0.52, 0.006, 6, 64]} />
                <meshBasicMaterial color="#8B5CF6" transparent opacity={0.6} toneMapped={false} />
              </mesh>
            )}
            <sprite
              ref={(s) => {
                haloSprites.current[i] = s;
              }}
            >
              <spriteMaterial
                ref={(m) => {
                  haloMats.current[i] = m;
                }}
                map={glow}
                transparent
                depthWrite={false}
                blending={THREE.AdditiveBlending}
                toneMapped={false}
              />
            </sprite>
            {!isMobile && (
              <Suspense fallback={null}>
                <Text
                  font={LABEL_FONT}
                  fontSize={0.19}
                  letterSpacing={0.14}
                  position={[0, -0.66, 0.05]}
                  anchorX="center"
                  anchorY="top"
                  color={n.kind === "agent" ? "#C4B5FD" : "#22D3EE"}
                  fillOpacity={0.92}
                >
                  {n.label.toUpperCase()}
                </Text>
              </Suspense>
            )}
          </group>
        ))}

        <mesh ref={burst} position={rzp}>
          <torusGeometry args={[1, 0.02, 8, 96]} />
          <meshBasicMaterial ref={burstMat} transparent opacity={0} depthWrite={false} toneMapped={false} />
        </mesh>
      </group>
    </group>
  );
}
