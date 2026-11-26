"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { effectsEnabled } from "@/lib/motion";
import { createQualityController, type QualityLevel } from "@/lib/quality";
import { AntaraGraph } from "./AntaraGraph";
import { CameraRig } from "./CameraRig";
import { CoreNode } from "./CoreNode";
import { Effects } from "./Effects";
import { MedflowPanels } from "./MedflowPanels";
import { ServiceSatellites } from "./ServiceSatellites";
import { SkillsCluster } from "./SkillsCluster";
import { ParticleField } from "./ParticleField";
import { MobileContext, QualityContext, useIsMobile, useQuality } from "./QualityContext";
import { scrollState } from "./scrollStore";

function QualityProbe({ onChange }: { onChange: (level: QualityLevel) => void }) {
  const controller = useRef(createQualityController());
  const current = useRef<QualityLevel>("high");
  useFrame((_, delta) => {
    const next = controller.current.sample(delta);
    if (next !== current.current) {
      current.current = next;
      onChange(next);
    }
  });
  return null;
}

/** Reports readiness after two rendered frames, so the cross-fade never reveals an empty canvas. */
function FirstFrame({ onReady }: { onReady: () => void }) {
  const frames = useRef(0);
  useFrame(() => {
    frames.current += 1;
    if (frames.current === 2) onReady();
  });
  return null;
}

function World() {
  const quality = useQuality();
  const isMobile = useIsMobile();
  const particles = isMobile || quality === "low" ? 500 : 1500;
  const effects = effectsEnabled({ isMobile, quality });
  useEffect(() => {
    scrollState.effects = effects;
  }, [effects]);
  return (
    <>
      <ParticleField count={particles} />
      <CoreNode position={[0, 0, 0]} />
      <ServiceSatellites />
      <AntaraGraph />
      <MedflowPanels />
      <SkillsCluster />
      <CoreNode position={[0, -105, 0]} />
      <CameraRig />
      {effects && <Effects />}
    </>
  );
}

export default function Scene({
  isMobile,
  onReady,
  onContextLost,
}: {
  isMobile: boolean;
  onReady: () => void;
  onContextLost: () => void;
}) {
  const [quality, setQuality] = useState<QualityLevel>("high");
  return (
    <Canvas
      dpr={[1, 1.75]}
      camera={{ fov: 50, position: [0, 0, 12], near: 0.1, far: 200 }}
      gl={{ antialias: true, powerPreference: "high-performance", alpha: false }}
      onCreated={({ gl, scene }) => {
        scene.background = new THREE.Color("#05070F");
        scene.fog = new THREE.Fog("#05070F", 18, 55);
        gl.domElement.addEventListener("webglcontextlost", (e) => {
          e.preventDefault();
          onContextLost();
        });
      }}
    >
      <QualityContext.Provider value={quality}>
        <MobileContext.Provider value={isMobile}>
          <QualityProbe onChange={setQuality} />
          <FirstFrame onReady={onReady} />
          <World />
        </MobileContext.Provider>
      </QualityContext.Provider>
    </Canvas>
  );
}
