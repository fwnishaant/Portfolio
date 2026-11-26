"use client";

import { useFrame, useThree } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";
import { introEase } from "@/lib/motion";
import { scrollState } from "./scrollStore";

const vertex = /* glsl */ `
  uniform float uTime;
  uniform float uSize;
  uniform float uPixelRatio;
  uniform float uIntro;
  attribute vec3 aScatter;
  attribute float aScale;
  attribute float aPhase;
  attribute vec3 aColor;
  varying vec3 vColor;
  varying float vAlpha;
  void main() {
    vec3 p = mix(aScatter, position, uIntro);
    p.y += sin(uTime * 0.15 + aPhase) * 0.25;
    p.x += cos(uTime * 0.12 + aPhase * 1.3) * 0.2;
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = uSize * aScale * uPixelRatio * (1.0 / -mv.z);
    vColor = aColor;
    vAlpha = 0.35 + 0.65 * (0.5 + 0.5 * sin(uTime * 0.9 + aPhase * 6.2831));
  }
`;

const fragment = /* glsl */ `
  varying vec3 vColor;
  varying float vAlpha;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    float a = smoothstep(0.5, 0.0, d);
    a *= a;
    gl_FragColor = vec4(vColor, a * vAlpha);
  }
`;

const PALETTE = [new THREE.Color("#8A94A7"), new THREE.Color("#22D3EE"), new THREE.Color("#8B5CF6"), new THREE.Color("#E6EDF7")];

function buildField(count: number) {
  const positions = new Float32Array(count * 3);
  const scales = new Float32Array(count);
  const phases = new Float32Array(count);
  const colors = new Float32Array(count * 3);
  const scatter = new Float32Array(count * 3);
  let seed = 7;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
  for (let i = 0; i < count; i++) {
    positions[i * 3] = (rand() - 0.5) * 60;
    positions[i * 3 + 1] = 15 - rand() * 115;
    positions[i * 3 + 2] = -6 - rand() * 30;
    scales[i] = 0.4 + rand() * rand() * 2.2;
    phases[i] = rand();
    const r = rand();
    const c = PALETTE[r < 0.62 ? 0 : r < 0.8 ? 1 : r < 0.93 ? 2 : 3];
    colors.set([c.r, c.g, c.b], i * 3);
    const u = rand() * 2 - 1;
    const th = rand() * Math.PI * 2;
    const s = Math.sqrt(1 - u * u) * 30;
    scatter.set([Math.cos(th) * s, u * 30, Math.sin(th) * s - 10], i * 3);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  g.setAttribute("aScale", new THREE.BufferAttribute(scales, 1));
  g.setAttribute("aPhase", new THREE.BufferAttribute(phases, 1));
  g.setAttribute("aColor", new THREE.BufferAttribute(colors, 3));
  g.setAttribute("aScatter", new THREE.BufferAttribute(scatter, 3));
  return g;
}

/** Drifting, twinkling star-dust that fills the whole scroll journey (y from +15 to -100). */
export function ParticleField({ count }: { count: number }) {
  const material = useRef<THREE.ShaderMaterial>(null);
  const dpr = useThree((s) => s.viewport.dpr);

  const geometry = useMemo(() => buildField(count), [count]);

  const uniforms = useMemo(
    () => ({ uTime: { value: 0 }, uSize: { value: 90 }, uPixelRatio: { value: 1 }, uIntro: { value: 0 } }),
    [],
  );

  useFrame((state) => {
    if (!material.current) return;
    const reduced = scrollState.reducedMotion;
    material.current.uniforms.uTime.value = reduced ? 0 : state.clock.elapsedTime;
    material.current.uniforms.uIntro.value = reduced ? 1 : introEase(state.clock.elapsedTime, 1.4);
    material.current.uniforms.uPixelRatio.value = dpr;
  });

  return (
    <points geometry={geometry} frustumCulled={false}>
      <shaderMaterial
        ref={material}
        vertexShader={vertex}
        fragmentShader={fragment}
        uniforms={uniforms}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
}
