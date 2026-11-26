"use client";

import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";
import { site } from "@/content/site";
import { servicesLit } from "@/lib/layouts";
import { makeGlowTexture } from "./CoreNode";
import { scrollState } from "./scrollStore";

const DIM = new THREE.Color("#2A3866");
const LIT = new THREE.Color("#22D3EE");

/** One satellite per service, orbiting the hero core; each lights up as the services chapter arrives. */
export function ServiceSatellites() {
  const count = site.services.length;
  const glow = useMemo(() => makeGlowTexture(), []);
  const orbit = useRef<THREE.Group>(null);
  const mats = useRef<(THREE.MeshBasicMaterial | null)[]>([]);
  const halos = useRef<(THREE.SpriteMaterial | null)[]>([]);
  const beams = useRef<(THREE.LineBasicMaterial | null)[]>([]);
  const energy = useRef(Array.from({ length: count }, () => 0));
  const tmp = useMemo(() => new THREE.Color(), []);

  const positions = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => {
        const a = (i / count) * Math.PI * 2 + 0.6;
        return new THREE.Vector3(Math.cos(a) * 4.1, Math.sin(a * 2) * 0.9, Math.sin(a) * 4.1);
      }),
    [count],
  );
  const beamGeometries = useMemo(
    () => positions.map((p) => new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), p])),
    [positions],
  );

  useFrame((_, delta) => {
    const lit = servicesLit(scrollState.t, count);
    const k = 1 - Math.exp(-5 * Math.min(delta, 0.1));
    if (orbit.current && !scrollState.reducedMotion) orbit.current.rotation.y += delta * 0.06;
    for (let i = 0; i < count; i++) {
      energy.current[i] += ((i < lit ? 1 : 0) - energy.current[i]) * k;
      const e = energy.current[i];
      tmp.copy(DIM).lerp(LIT, e).multiplyScalar(0.8 + e * 1.2);
      const mat = mats.current[i];
      if (mat) {
        mat.color.copy(tmp);
        mat.opacity = 0.15 + e * 0.85;
      }
      if (halos.current[i]) halos.current[i]!.opacity = 0.1 + e * 0.8;
      if (beams.current[i]) beams.current[i]!.opacity = 0.05 + e * 0.4;
    }
  });

  return (
    <group ref={orbit}>
      {positions.map((p, i) => (
        <group key={i}>
          <lineSegments geometry={beamGeometries[i]}>
            <lineBasicMaterial
              ref={(m) => {
                beams.current[i] = m;
              }}
              color="#22D3EE"
              transparent
              opacity={0.05}
              toneMapped={false}
            />
          </lineSegments>
          <mesh position={p}>
            <icosahedronGeometry args={[0.16, 2]} />
            <meshBasicMaterial
              ref={(m) => {
                mats.current[i] = m;
              }}
              transparent
              opacity={0.15}
              depthWrite={false}
              toneMapped={false}
            />
          </mesh>
          <sprite position={p} scale={[1.3, 1.3, 1]}>
            <spriteMaterial
              ref={(m) => {
                halos.current[i] = m;
              }}
              map={glow}
              color="#22D3EE"
              transparent
              opacity={0.1}
              depthWrite={false}
              blending={THREE.AdditiveBlending}
              toneMapped={false}
            />
          </sprite>
        </group>
      ))}
    </group>
  );
}
