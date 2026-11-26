"use client";

import { Text } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { Suspense, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { site } from "@/content/site";
import { skillLayout } from "@/lib/layouts";
import { useIsMobile } from "./QualityContext";
import { scrollState } from "./scrollStore";

const FONT = "/fonts/jetbrains-mono-500.woff";
const CYAN = new THREE.Color("#22D3EE");
const VIOLET = new THREE.Color("#8B5CF6");
const HOT = new THREE.Color(1.6, 2.2, 2.4);

/** Skills as a constellation: one hub per group, skills orbiting their hub. Hovering a chip lights its star. */
export function SkillsCluster() {
  const isMobile = useIsMobile();
  const layout = useMemo(() => skillLayout(site.skills), []);
  const group = useRef<THREE.Group>(null);
  const nodeRefs = useRef<(THREE.Mesh | null)[]>([]);
  const [hovered, setHovered] = useState<number>(-1);
  const hoveredRef = useRef(-1);
  const tmp = useMemo(() => new THREE.Color(), []);

  const lines = useMemo(() => {
    const pts: THREE.Vector3[] = [];
    layout.nodes.forEach((n) => {
      pts.push(new THREE.Vector3(...layout.hubs[n.hub].position), new THREE.Vector3(...n.position));
    });
    layout.hubs.forEach((h, i) => {
      const next = layout.hubs[(i + 1) % layout.hubs.length];
      pts.push(new THREE.Vector3(...h.position), new THREE.Vector3(...next.position));
    });
    return new THREE.BufferGeometry().setFromPoints(pts);
  }, [layout]);

  useFrame((state, delta) => {
    const idx = scrollState.hoveredSkill ? layout.nodes.findIndex((n) => n.name === scrollState.hoveredSkill) : -1;
    if (idx !== hoveredRef.current) {
      hoveredRef.current = idx;
      setHovered(idx);
    }
    if (group.current && !scrollState.reducedMotion) {
      group.current.rotation.y += delta * 0.05;
      group.current.rotation.x = Math.sin(state.clock.elapsedTime * 0.1) * 0.08;
    }
    const k = 1 - Math.exp(-10 * Math.min(delta, 0.1));
    nodeRefs.current.forEach((m, i) => {
      if (!m) return;
      const on = i === idx;
      const s = THREE.MathUtils.lerp(m.scale.x, on ? 2.4 : 1, k);
      m.scale.setScalar(s);
      tmp.copy(layout.nodes[i].hub % 2 ? VIOLET : CYAN);
      if (on) tmp.copy(HOT);
      (m.material as THREE.MeshBasicMaterial).color.lerp(tmp, k);
    });
  });

  const hoveredNode = hovered >= 0 ? layout.nodes[hovered] : null;

  return (
    <group position={[-18, -80, 0]} scale={isMobile ? 0.8 : 1}>
      <group ref={group}>
        <lineSegments geometry={lines}>
          <lineBasicMaterial color="#22D3EE" transparent opacity={0.16} toneMapped={false} />
        </lineSegments>
        {layout.hubs.map((h) => (
          <group key={h.name} position={h.position}>
            <mesh>
              <octahedronGeometry args={[0.22, 0]} />
              <meshBasicMaterial color={new THREE.Color(0.5, 1.4, 1.6)} toneMapped={false} />
            </mesh>
            {!isMobile && (
              <Suspense fallback={null}>
                <Text font={FONT} fontSize={0.2} letterSpacing={0.14} position={[0, 0.42, 0]} color="#8A94A7" anchorX="center">
                  {h.name.toUpperCase()}
                </Text>
              </Suspense>
            )}
          </group>
        ))}
        {layout.nodes.map((n, i) => (
          <mesh
            key={n.name}
            position={n.position}
            ref={(m) => {
              nodeRefs.current[i] = m;
            }}
          >
            <icosahedronGeometry args={[0.08, 2]} />
            <meshBasicMaterial color={n.hub % 2 ? VIOLET : CYAN} toneMapped={false} />
          </mesh>
        ))}
        {hoveredNode && (
          <Suspense fallback={null}>
            <Text
              font={FONT}
              fontSize={0.28}
              letterSpacing={0.08}
              position={[hoveredNode.position[0], hoveredNode.position[1] + 0.4, hoveredNode.position[2]]}
              color="#E6EDF7"
              anchorX="center"
            >
              {hoveredNode.name}
            </Text>
          </Suspense>
        )}
      </group>
    </group>
  );
}
