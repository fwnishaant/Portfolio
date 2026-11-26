"use client";

import { useFrame } from "@react-three/fiber";
import { useRef } from "react";
import * as THREE from "three";
import { MOBILE_WAYPOINTS, WAYPOINTS, poseAt } from "@/lib/camera";
import { parallaxTarget } from "@/lib/motion";
import { useIsMobile } from "./QualityContext";
import { scrollState } from "./scrollStore";

/**
 * Flies the camera between chapter waypoints as the page scrolls (damped, ~4/s).
 * With reduced motion it cuts straight to the nearest chapter's framing: no flight.
 * On desktop the pointer adds a gentle parallax (up to 0.6 units).
 */
export function CameraRig() {
  const isMobile = useIsMobile();
  const look = useRef(new THREE.Vector3());
  const goalPos = useRef(new THREE.Vector3());
  const goalLook = useRef(new THREE.Vector3());
  const ready = useRef(false);
  const parallax = useRef(new THREE.Vector2());

  useFrame((state, delta) => {
    const waypoints = isMobile ? MOBILE_WAYPOINTS : WAYPOINTS;
    const t = scrollState.reducedMotion ? Math.round(scrollState.t) : scrollState.t;
    const pose = poseAt(waypoints, t);
    if (!isMobile && !scrollState.reducedMotion) {
      const [px, py] = parallaxTarget(scrollState.pointer.x, scrollState.pointer.y, 0.6);
      const kp = 1 - Math.exp(-2.5 * Math.min(delta, 0.1));
      parallax.current.x += (px - parallax.current.x) * kp;
      parallax.current.y += (py - parallax.current.y) * kp;
    }
    goalPos.current.set(...pose.position);
    goalPos.current.x += parallax.current.x;
    goalPos.current.y += parallax.current.y;
    goalLook.current.set(...pose.target);

    const cam = state.camera;
    if (!ready.current || scrollState.reducedMotion) {
      cam.position.copy(goalPos.current);
      look.current.copy(goalLook.current);
      ready.current = true;
    } else {
      const k = 1 - Math.exp(-4 * Math.min(delta, 0.1));
      cam.position.lerp(goalPos.current, k);
      look.current.lerp(goalLook.current, k);
    }
    cam.lookAt(look.current);
  });

  return null;
}
