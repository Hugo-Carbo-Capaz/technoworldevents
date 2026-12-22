"use client";

import { type Ref, useEffect, useMemo, useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

/** Shared visual language for every globe in the app (intro + explore). */
export const GLOBE_ACCENT = "#FF2D55";
export const GLOBE_LIME = "#E8FF3D";
export const GLOBE_CORE = "#0A0908";

export function smoothstep(a: number, b: number, x: number) {
  const t = Math.max(0, Math.min(1, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
}

/** lat/lng (degrees) → point on a sphere of the given radius. */
export function latLngToVector3(lat: number, lng: number, radius: number) {
  const phi = (90 - lat) * (Math.PI / 180);
  const theta = (lng + 180) * (Math.PI / 180);
  return new THREE.Vector3(
    -radius * Math.sin(phi) * Math.cos(theta),
    radius * Math.cos(phi),
    radius * Math.sin(phi) * Math.sin(theta),
  );
}

/** Slight downward tilt so a globe view leans its northern hemisphere
 *  toward the camera (a natural "looking at a globe" angle). */
export const GLOBE_TILT = -0.42;

/**
 * Euler (YXZ) angles for the globe group so `target` (a point on the unit
 * sphere) faces the camera at the given tilt. Used only to derive the
 * quaternions below — all live rotation is quaternion-based.
 */
function facingEuler(
  target: THREE.Vector3,
  tilt: number,
): { x: number; y: number } {
  const n = target.clone().normalize();
  const s = Math.sin(tilt);
  const c = Math.cos(tilt);
  const zAfterRx = n.y * s + n.z * c; // z of n after Rx(tilt) under YXZ
  return { x: tilt, y: Math.atan2(-n.x, zAfterRx) };
}

/** Quaternion that brings `target` to face the camera at `tilt`. Shared by
 *  the initial orientation and the "focus a city" easing so a trackball
 *  drag, the auto-spin and a focus all compose on the same representation. */
export function orientationQuaternion(
  target: THREE.Vector3,
  tilt: number = GLOBE_TILT,
): THREE.Quaternion {
  const e = facingEuler(target, tilt);
  return new THREE.Quaternion().setFromEuler(
    new THREE.Euler(e.x, e.y, 0, "YXZ"),
  );
}

/** Initial globe orientation: Europe / the Iberian peninsula facing front. */
export function europeFacingQuaternion(tilt: number = GLOBE_TILT) {
  return orientationQuaternion(latLngToVector3(40, -3, 1), tilt);
}

/* -------------------------------------------------------------------------- */
/*  Continent dots — samples a tiny land-mask PNG once and scatters points     */
/*  over the landmasses so the globe reads as a world, not a bare sphere.      */
/* -------------------------------------------------------------------------- */
const LAND_MASK_SRC = "/globe-land.png";
const CONTINENT_RADIUS = 1.008;
const CONTINENT_STEP_DEG = 1.25;

let cachedLandDots: Float32Array | null = null;

function sampleLandDots(img: HTMLImageElement): Float32Array {
  const w = img.naturalWidth;
  const h = img.naturalHeight;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) return new Float32Array(0);
  ctx.drawImage(img, 0, 0);
  const data = ctx.getImageData(0, 0, w, h).data;

  const pts: number[] = [];
  // skip the polar caps — equirectangular smear + Antarctica add noise
  for (let lat = -72; lat <= 72; lat += CONTINENT_STEP_DEG) {
    for (let lng = -180; lng < 180; lng += CONTINENT_STEP_DEG) {
      const px = Math.min(w - 1, Math.floor(((lng + 180) / 360) * w));
      const py = Math.min(h - 1, Math.floor(((90 - lat) / 180) * h));
      if (data[(py * w + px) * 4] < 128) continue; // black = ocean
      const jLat = lat + (Math.random() - 0.5) * CONTINENT_STEP_DEG;
      const jLng = lng + (Math.random() - 0.5) * CONTINENT_STEP_DEG;
      const v = latLngToVector3(jLat, jLng, CONTINENT_RADIUS);
      pts.push(v.x, v.y, v.z);
    }
  }
  return new Float32Array(pts);
}

function ContinentDots({
  fadeRef,
}: {
  fadeRef?: React.MutableRefObject<number>;
}) {
  const points = useRef<THREE.Points>(null);
  const [positions, setPositions] = useState<Float32Array | null>(
    cachedLandDots,
  );

  useEffect(() => {
    if (cachedLandDots) return;
    let alive = true;
    const img = new Image();
    img.decoding = "async";
    img.onload = () => {
      try {
        cachedLandDots = sampleLandDots(img);
        if (alive) setPositions(cachedLandDots);
      } catch {
        /* canvas tainted / decode failed — globe just stays wireframe */
      }
    };
    img.src = LAND_MASK_SRC;
    return () => {
      alive = false;
    };
  }, []);

  const geometry = useMemo(() => {
    if (!positions) return null;
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    return geo;
  }, [positions]);

  useEffect(() => () => geometry?.dispose(), [geometry]);

  useFrame(() => {
    if (!points.current || !fadeRef) return;
    (points.current.material as THREE.PointsMaterial).opacity =
      0.85 * (1 - smoothstep(0.15, 0.55, fadeRef.current));
  });

  if (!geometry) return null;

  return (
    <points ref={points} geometry={geometry} frustumCulled={false}>
      <pointsMaterial
        color="#FF8FA8"
        size={0.0155}
        sizeAttenuation
        transparent
        opacity={0.85}
        depthWrite={false}
      />
    </points>
  );
}

/**
 * The wireframe globe: dark core, magenta icosphere, atmosphere, and a
 * dotted map of the continents. Mesh refs are optional so an animation
 * (the intro's dive-dissolve) can fade the materials per frame.
 */
export function WireGlobe({
  coreRef,
  wireRef,
  atmoRef,
  fadeRef,
}: {
  coreRef?: Ref<THREE.Mesh>;
  wireRef?: Ref<THREE.Mesh>;
  atmoRef?: Ref<THREE.Mesh>;
  fadeRef?: React.MutableRefObject<number>;
}) {
  return (
    <>
      <mesh ref={coreRef}>
        <sphereGeometry args={[0.965, 32, 24]} />
        <meshBasicMaterial color={GLOBE_CORE} />
      </mesh>

      <mesh ref={wireRef}>
        <icosahedronGeometry args={[1, 4]} />
        <meshBasicMaterial
          color={GLOBE_ACCENT}
          wireframe
          transparent
          opacity={0.22}
        />
      </mesh>

      <ContinentDots fadeRef={fadeRef} />

      <mesh ref={atmoRef} scale={1.22}>
        <sphereGeometry args={[1, 24, 16]} />
        <meshBasicMaterial
          color={GLOBE_ACCENT}
          transparent
          opacity={0.05}
          side={THREE.BackSide}
        />
      </mesh>
    </>
  );
}

/** Sparse lime motes drifting around the globe. */
export function GlobeSparks({
  count = 70,
  fadeRef,
  spin = true,
}: {
  count?: number;
  fadeRef?: React.MutableRefObject<number>;
  spin?: boolean;
}) {
  const points = useRef<THREE.Points>(null);
  const geometry = useMemo(() => {
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i += 1) {
      const radius = 3.6 + Math.random() * 3.4;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      positions[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = radius * Math.sin(phi) * Math.sin(theta);
      positions[i * 3 + 2] = radius * Math.cos(phi);
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    return geo;
  }, [count]);

  useEffect(() => () => geometry.dispose(), [geometry]);

  useFrame((_, delta) => {
    if (!points.current) return;
    if (spin) points.current.rotation.y += delta * 0.025;
    if (fadeRef) {
      (points.current.material as THREE.PointsMaterial).opacity =
        0.45 * (1 - smoothstep(0.1, 0.5, fadeRef.current));
    }
  });

  return (
    <points ref={points} geometry={geometry}>
      <pointsMaterial
        color={GLOBE_LIME}
        size={0.014}
        sizeAttenuation
        transparent
        opacity={0.45}
      />
    </points>
  );
}
