/** Capability checks for the opening globe animation. All client-only. */

export function prefersReducedMotion(): boolean {
  if (typeof window === "undefined" || !window.matchMedia) return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/**
 * True only when the device can be expected to run a small WebGL scene
 * smoothly. Bails on: no WebGL, software renderers (SwiftShader / llvmpipe),
 * and obviously memory-constrained devices. Conservative on purpose — a
 * false here just means the visitor skips straight to the slideshow.
 */
export function canRunWebGLIntro(): boolean {
  if (typeof window === "undefined" || typeof document === "undefined") {
    return false;
  }

  const deviceMemory = (navigator as Navigator & { deviceMemory?: number })
    .deviceMemory;
  if (typeof deviceMemory === "number" && deviceMemory > 0 && deviceMemory <= 2) {
    return false;
  }

  let gl: WebGLRenderingContext | null = null;
  try {
    const canvas = document.createElement("canvas");
    gl =
      (canvas.getContext("webgl") as WebGLRenderingContext | null) ||
      (canvas.getContext(
        "experimental-webgl",
      ) as WebGLRenderingContext | null);
  } catch {
    return false;
  }
  if (!gl) return false;

  try {
    const info = gl.getExtension("WEBGL_debug_renderer_info");
    if (info) {
      const renderer = String(
        gl.getParameter(info.UNMASKED_RENDERER_WEBGL) || "",
      ).toLowerCase();
      if (/swiftshader|llvmpipe|software|basic render|mesa offscreen/.test(renderer)) {
        return false;
      }
    }
  } catch {
    /* renderer info unavailable — proceed */
  }

  try {
    gl.getExtension("WEBGL_lose_context")?.loseContext();
  } catch {
    /* ignore */
  }

  return true;
}
