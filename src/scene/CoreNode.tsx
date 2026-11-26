"use client";

import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";
import { introEase } from "@/lib/motion";
import { scrollState } from "./scrollStore";

const fresnelVertex = /* glsl */ `
  varying vec3 vNormal;
  varying vec3 vView;
  void main() {
    vec4 world = modelMatrix * vec4(position, 1.0);
    vNormal = normalize(mat3(modelMatrix) * normal);
    vView = normalize(cameraPosition - world.xyz);
    gl_Position = projectionMatrix * viewMatrix * world;
  }
`;

const fresnelFragment = /* glsl */ `
  uniform vec3 uRim;
  uniform vec3 uCore;
  uniform float uPulse;
  varying vec3 vNormal;
  varying vec3 vView;
  void main() {
    float f = 1.0 - max(dot(normalize(vNormal), normalize(vView)), 0.0);
    float rim = pow(f, 2.4);
    vec3 col = mix(uCore * 0.35, uRim * (1.6 + uPulse), rim);
    float alpha = clamp(0.18 + rim * 1.1, 0.0, 1.0);
    gl_FragColor = vec4(col, alpha);
  }
`;

const ORBIT_POINTS = 220;

/** Soft radial glow used as an additive halo, generated once on a small canvas. */
export function makeGlowTexture(): THREE.Texture {
  const size = 128;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
    g.addColorStop(0, "rgba(255,255,255,1)");
    g.addColorStop(0.2, "rgba(255,255,255,0.55)");
    g.addColorStop(0.5, "rgba(255,255,255,0.12)");
    g.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, size, size);
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

/** The glowing "core" agent: fresnel glass orb, rotating lattice, bright heart and orbiting signals. */
export function CoreNode({ position = [0, 0, 0] as [number, number, number] }) {
  const group = useRef<THREE.Group>(null);
  const lattice = useRef<THREE.LineSegments>(null);
  const heart = useRef<THREE.Mesh>(null);
  const orbit = useRef<THREE.Points>(null);
  const shell = useRef<THREE.ShaderMaterial>(null);

  const shellUniforms = useMemo(
    () => ({
      uRim: { value: new THREE.Color("#22D3EE") },
      uCore: { value: new THREE.Color("#8B5CF6") },
      uPulse: { value: 0 },
    }),
    [],
  );

  const glow = useMemo(() => makeGlowTexture(), []);

  const latticeGeometry = useMemo(
    () => new THREE.EdgesGeometry(new THREE.IcosahedronGeometry(1.85, 1)),
    [],
  );

  const orbitGeometry = useMemo(() => {
    const positions = new Float32Array(ORBIT_POINTS * 3);
    for (let i = 0; i < ORBIT_POINTS; i++) {
      const ring = i % 3;
      const a = (i / ORBIT_POINTS) * Math.PI * 2 * 3 + ring;
      const r = 2.5 + ring * 0.45 + Math.sin(i * 12.9898) * 0.06;
      const tilt = [0.35, -0.6, 1.1][ring];
      const x = Math.cos(a) * r;
      const z = Math.sin(a) * r;
      positions[i * 3] = x;
      positions[i * 3 + 1] = z * Math.sin(tilt);
      positions[i * 3 + 2] = z * Math.cos(tilt);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    return g;
  }, []);

  useFrame((state, rawDelta) => {
    const reduced = scrollState.reducedMotion;
    const t = reduced ? 0 : state.clock.elapsedTime;
    const delta = reduced ? 0 : rawDelta;
    if (group.current) group.current.scale.setScalar(reduced ? 1 : Math.max(0.001, introEase(state.clock.elapsedTime - 0.3, 1.2)));
    const pulse = 0.5 + 0.5 * Math.sin(t * Math.PI); // 0.5 Hz
    if (shell.current) shell.current.uniforms.uPulse.value = pulse * 0.8;
    if (group.current) group.current.rotation.y += delta * 0.08;
    if (lattice.current) {
      lattice.current.rotation.x += delta * 0.12;
      lattice.current.rotation.z -= delta * 0.07;
    }
    if (heart.current) heart.current.scale.setScalar(0.85 + pulse * 0.15);
    if (orbit.current) orbit.current.rotation.y -= delta * 0.25;
  });

  return (
    <group ref={group} position={position}>
      <mesh>
        <icosahedronGeometry args={[1.4, 6]} />
        <shaderMaterial
          ref={shell}
          vertexShader={fresnelVertex}
          fragmentShader={fresnelFragment}
          uniforms={shellUniforms}
          transparent
          depthWrite={false}
          toneMapped={false}
        />
      </mesh>
      <mesh ref={heart}>
        <icosahedronGeometry args={[0.55, 4]} />
        <meshBasicMaterial color={new THREE.Color(0.55, 1.5, 1.8)} toneMapped={false} />
      </mesh>
      <sprite scale={[3.2, 3.2, 1]}>
        <spriteMaterial map={glow} color="#22D3EE" transparent opacity={0.9} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} />
      </sprite>
      <sprite scale={[9, 9, 1]}>
        <spriteMaterial map={glow} color="#8B5CF6" transparent opacity={0.35} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} />
      </sprite>
      <lineSegments ref={lattice} geometry={latticeGeometry}>
        <lineBasicMaterial color="#8B5CF6" transparent opacity={0.45} toneMapped={false} />
      </lineSegments>
      <points ref={orbit} geometry={orbitGeometry}>
        <pointsMaterial
          color={new THREE.Color(0.6, 1.6, 1.9)}
          size={0.045}
          sizeAttenuation
          transparent
          opacity={0.9}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          toneMapped={false}
        />
      </points>
      {[0.35, -0.6, 1.1].map((tilt, i) => (
        <mesh key={tilt} rotation={[Math.PI / 2 - tilt, 0, 0]}>
          <torusGeometry args={[2.5 + i * 0.45, 0.004, 6, 160]} />
          <meshBasicMaterial color="#22D3EE" transparent opacity={0.22} toneMapped={false} />
        </mesh>
      ))}
    </group>
  );
}
