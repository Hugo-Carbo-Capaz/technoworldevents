"use client";

import { useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import {
  europeFacingQuaternion,
  GlobeSparks,
  WireGlobe,
} from "@/components/globe/wire-globe";

const EXIT_DURATION_S = 0.62;
const WORDMARK = "TECNO WORLD EVENTS  ·  ";

function easeOutCubic(t: number) {
  return 1 - Math.pow(1 - t, 3);
}
function smoothstep(a: number, b: number, x: number) {
  const t = Math.max(0, Math.min(1, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
}

/** Rest camera distance so the globe keeps clear margins on any aspect. */
function restCameraZ(): number {
  if (typeof window === "undefined") return 4.4;
  const aspect = window.innerWidth / Math.max(1, window.innerHeight);
  if (aspect < 0.65) return 7.6;
  if (aspect < 0.95) return 5.9;
  return 4.9;
}

/* -------------------------------------------------------------------------- */
/*  Idle frame-rate cap — skip the render work on most frames while the globe */
/*  just spins (invisible at a glance), full rate during the exit dive.       */
/* -------------------------------------------------------------------------- */
function FrameCap({
  exiting,
  exitRef,
}: {
  exiting: boolean;
  exitRef: React.MutableRefObject<number>;
}) {
  const setFrameloop = useThree((s) => s.setFrameloop);
  const invalidate = useThree((s) => s.invalidate);
  const exitingRef = useRef(exiting);
  exitingRef.current = exiting;

  useEffect(() => {
    setFrameloop("demand");
    let raf = 0;
    let last = 0;
    const loop = (t: number) => {
      raf = requestAnimationFrame(loop);
      // full rate only while the dive is actually animating; once the globe
      // has fully dissolved there is nothing left to draw
      if (exitingRef.current) {
        if (exitRef.current < 1) invalidate();
        return;
      }
      if (t - last < 1000 / 40) return;
      last = t;
      invalidate();
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [setFrameloop, invalidate, exitRef]);

  return null;
}

/* -------------------------------------------------------------------------- */
/*  Wordmark ring — a canvas texture on a flat annulus, inside the WebGL      */
/*  scene: one draw call, GPU rotation, no giant compositor layer to repaint. */
/* -------------------------------------------------------------------------- */
function annulusGeometry(inner: number, outer: number, segments: number) {
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];
  for (let i = 0; i <= segments; i += 1) {
    const a = (i / segments) * Math.PI * 2;
    const cos = Math.cos(a);
    const sin = Math.sin(a);
    positions.push(cos * inner, sin * inner, 0, cos * outer, sin * outer, 0);
    // reversed u so the text reads left-to-right from the front face
    const u = 1 - i / segments;
    uvs.push(u, 0, u, 1);
    if (i < segments) {
      const b = i * 2;
      indices.push(b, b + 1, b + 2, b + 1, b + 3, b + 2);
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  return geo;
}

function buildRingTexture(): { texture: THREE.CanvasTexture; repeats: number } | null {
  if (typeof document === "undefined") return null;
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  // Power-of-two so WebGL allows RepeatWrapping + mipmaps.
  const W = 2048;
  const H = 128;
  canvas.width = W;
  canvas.height = H;

  const mono =
    getComputedStyle(document.documentElement)
      .getPropertyValue("--font-jetbrains")
      .trim() || "monospace";
  const font = `600 44px ${mono}, "JetBrains Mono", monospace`;
  ctx.font = font;
  const naturalUnit = Math.max(1, ctx.measureText(WORDMARK).width);
  const units = Math.max(3, Math.round(W / naturalUnit));

  // Squeeze/stretch horizontally so `units` wordmarks span exactly W → the
  // texture tiles seamlessly under RepeatWrapping.
  ctx.save();
  ctx.scale(W / (units * naturalUnit), 1);
  ctx.font = font;
  ctx.textBaseline = "middle";
  ctx.textAlign = "left";
  ctx.fillStyle = "rgba(244, 242, 238, 0.82)";
  for (let i = 0; i < units; i += 1) {
    ctx.fillText(WORDMARK, i * naturalUnit, H / 2 + 2);
  }
  ctx.restore();

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.ClampToEdgeWrapping;
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  texture.magFilter = THREE.LinearFilter;
  texture.anisotropy = 4;
  texture.generateMipmaps = true;
  texture.needsUpdate = true;
  return { texture, repeats: 3 };
}

function WordmarkRing({ exitRef }: { exitRef: React.MutableRefObject<number> }) {
  const mesh = useRef<THREE.Mesh>(null);
  const built = useMemo(buildRingTexture, []);
  const geometry = useMemo(() => annulusGeometry(1.0, 1.14, 140), []);

  useEffect(() => {
    if (built) built.texture.repeat.set(built.repeats, 1);
    return () => {
      built?.texture.dispose();
      geometry.dispose();
    };
  }, [built, geometry]);

  useFrame((_, delta) => {
    if (!mesh.current) return;
    mesh.current.rotation.z -= delta * 0.09;
    const e = exitRef.current;
    const mat = mesh.current.material as THREE.MeshBasicMaterial;
    mat.opacity = 1 - smoothstep(0.15, 0.6, e);
    const s = 1 + e * 9;
    mesh.current.scale.set(s, s, s);
  });

  if (!built) return null;

  return (
    <mesh ref={mesh} geometry={geometry}>
      <meshBasicMaterial
        map={built.texture}
        transparent
        depthWrite={false}
        side={THREE.DoubleSide}
        toneMapped={false}
      />
    </mesh>
  );
}

/* -------------------------------------------------------------------------- */
/*  Globe                                                                     */
/* -------------------------------------------------------------------------- */
function Globe({
  exiting,
  restZ,
  exitRef,
}: {
  exiting: boolean;
  restZ: number;
  exitRef: React.MutableRefObject<number>;
}) {
  const group = useRef<THREE.Group>(null);
  const coreRef = useRef<THREE.Mesh>(null);
  const wireRef = useRef<THREE.Mesh>(null);
  const atmoRef = useRef<THREE.Mesh>(null);
  const startZ = useRef<number | null>(null);
  const restSet = useRef(false);
  // Europe/Iberia faces the camera when the globe appears; it spins from there.
  const baseQuat = useMemo(europeFacingQuaternion, []);
  const dq = useMemo(() => new THREE.Quaternion(), []);
  const axisUp = useMemo(() => new THREE.Vector3(0, 1, 0), []);
  const started = useRef(false);

  useFrame((state, delta) => {
    const g = group.current;
    if (!g) return;

    if (!started.current) {
      g.quaternion.copy(baseQuat);
      started.current = true;
    }
    dq.setFromAxisAngle(axisUp, delta * 0.16); // spin about world Y
    g.quaternion.premultiply(dq);

    if (!exiting) {
      if (!restSet.current) {
        state.camera.position.z = restZ;
        restSet.current = true;
      }
      return;
    }

    if (startZ.current === null) startZ.current = state.camera.position.z;
    exitRef.current = Math.min(1, exitRef.current + delta / EXIT_DURATION_S);
    const e = easeOutCubic(exitRef.current);

    // dive the camera through the globe's centre
    state.camera.position.z = startZ.current * (1 - e) + 0.15 * e;
    state.camera.updateProjectionMatrix();

    // globe balloons past the camera and dissolves in the second half
    g.scale.setScalar(0.92 + e * 9);
    const fade = 1 - smoothstep(0.35, 0.9, e);
    if (wireRef.current) {
      (wireRef.current.material as THREE.MeshBasicMaterial).opacity = 0.22 * fade;
    }
    if (atmoRef.current) {
      (atmoRef.current.material as THREE.MeshBasicMaterial).opacity = 0.05 * fade;
    }
    if (coreRef.current) {
      const m = coreRef.current.material as THREE.MeshBasicMaterial;
      m.transparent = true;
      m.opacity = fade;
    }
  });

  return (
    <group ref={group} scale={0.92}>
      <WireGlobe
        coreRef={coreRef}
        wireRef={wireRef}
        atmoRef={atmoRef}
        fadeRef={exitRef}
      />
    </group>
  );
}

/** Surfaces a lost/failed WebGL context so the intro can bail. */
function ContextGuard({ onError }: { onError: () => void }) {
  const renderer = useThree((s) => s.gl);
  const reported = useRef(false);

  useFrame(() => {
    if (reported.current) return;
    const ctx = renderer?.getContext?.() as WebGLRenderingContext | undefined;
    if (ctx && typeof ctx.isContextLost === "function" && ctx.isContextLost()) {
      reported.current = true;
      onError();
    }
  });

  return null;
}

/** Default export so `next/dynamic` bundles three + @react-three/fiber into
 *  one lazy chunk. Only mounted after WebGL support is confirmed. */
export default function GlobeScene({
  exiting,
  onError,
}: {
  exiting: boolean;
  onError: () => void;
}) {
  const restZ = useMemo(restCameraZ, []);
  const exitRef = useRef(0);

  return (
    <Canvas
      className="!absolute !inset-0"
      dpr={1.5}
      frameloop="demand"
      camera={{ position: [0, 0, restZ], fov: 38 }}
      gl={{ antialias: true, powerPreference: "default", alpha: true }}
      onCreated={({ gl }) => gl.setClearColor(0x000000, 0)}
      fallback={null}
    >
      <FrameCap exiting={exiting} exitRef={exitRef} />
      <ContextGuard onError={onError} />
      <Globe exiting={exiting} restZ={restZ} exitRef={exitRef} />
      <WordmarkRing exitRef={exitRef} />
      <GlobeSparks count={70} fadeRef={exitRef} />
    </Canvas>
  );
}
