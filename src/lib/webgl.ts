/**
 * True when the browser can create a WebGL 2 context — three.js (r163+) requires WebGL 2,
 * so a WebGL 1-only browser must get the static fallback. The probe context is released at once.
 */
export function hasWebGL(): boolean {
  try {
    const canvas = document.createElement("canvas");
    const gl = canvas.getContext("webgl2");
    if (!gl) return false;
    gl.getExtension("WEBGL_lose_context")?.loseContext();
    return true;
  } catch {
    return false;
  }
}
