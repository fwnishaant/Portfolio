"use client";

import { Bloom, EffectComposer, Noise, Vignette } from "@react-three/postprocessing";
import { BlendFunction } from "postprocessing";

/** Cinematic finish: bloom on the bright HDR parts, a whisper of film grain, soft vignette. */
export function Effects() {
  return (
    <EffectComposer multisampling={4}>
      <Bloom intensity={1.1} luminanceThreshold={0.55} luminanceSmoothing={0.25} mipmapBlur />
      <Noise opacity={0.035} blendFunction={BlendFunction.OVERLAY} premultiply />
      <Vignette offset={0.28} darkness={0.72} />
    </EffectComposer>
  );
}
