"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import type { Event } from "@/lib/types";
import { CityEventCard } from "@/components/globe/CityEventCard";
import {
  europeFacingQuaternion,
  GLOBE_ACCENT,
  GlobeSparks,
  latLngToVector3,
  orientationQuaternion,
  WireGlobe,
} from "@/components/globe/wire-globe";

export type GlobeCity = {
  city: string;
  lat: number;
  lng: number;
  events: Event[];
};

/** Drag state shared between the DOM container and the R3F frame loop.
 *  `travel` is the total distance since press (for the tap-vs-drag test);
 *  `dx/dy` are the un-consumed delta the frame loop applies then zeroes. */
type DragState = {
  active: boolean;
  moved: boolean;
  lastX: number;
  lastY: number;
  dx: number;
  dy: number;
  travel: number;
};

const MARKER_RADIUS = 1.022;
const DRAG_THRESHOLD_PX = 6;
/** A touch more tilt than the intro so Iberia clears the top edge. */
const GLOBO_TILT = -0.52;

function cameraDistance() {
  if (typeof window === "undefined") return 3.4;
  return window.innerWidth / Math.max(1, window.innerHeight) < 0.8 ? 4.1 : 3.4;
}

/** Cap the render rate to ~40fps — plenty for a slow globe, keeps low-end
 *  phones smooth. Full rate while the user is actively dragging. */
function FrameCap({ activeRef }: { activeRef: React.MutableRefObject<boolean> }) {
  const setFrameloop = useThree((s) => s.setFrameloop);
  const invalidate = useThree((s) => s.invalidate);

  useEffect(() => {
    setFrameloop("demand");
    let raf = 0;
    let last = 0;
    const loop = (t: number) => {
      raf = requestAnimationFrame(loop);
      const gap = activeRef.current ? 0 : 1000 / 40;
      if (t - last < gap) return;
      last = t;
      invalidate();
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [setFrameloop, invalidate, activeRef]);

  return null;
}

/* -------------------------------------------------------------------------- */
/*  Marker                                                                    */
/* -------------------------------------------------------------------------- */
function CityMarker({
  position,
  count,
  active,
  onPick,
}: {
  position: THREE.Vector3;
  count: number;
  active: boolean;
  onPick: () => void;
}) {
  const group = useRef<THREE.Group>(null);
  const ring = useRef<THREE.Mesh>(null);
  const facing = useRef(false);
  const world = useRef(new THREE.Vector3());
  const [hovered, setHovered] = useState(false);

  const size = 0.014 + Math.min(count, 5) * 0.0019;
  const lit = active || hovered;

  useFrame((state, delta) => {
    if (!group.current) return;
    group.current.getWorldPosition(world.current);
    facing.current = world.current.z > 0.1;

    const s = facing.current ? (active ? 1.35 : hovered ? 1.15 : 1) : 0.001;
    group.current.scale.lerp(
      new THREE.Vector3(s, s, s),
      Math.min(1, delta * 12),
    );

    if (ring.current && lit) {
      const pulse = 0.75 + 0.25 * Math.sin(state.clock.elapsedTime * 4);
      ring.current.scale.setScalar(pulse * (active ? 1.15 : 1));
    }
  });

  const activate = (e: { stopPropagation: () => void }) => {
    if (!facing.current) return;
    e.stopPropagation();
    onPick();
  };

  return (
    <group ref={group} position={[position.x, position.y, position.z]}>
      <mesh
        frustumCulled={false}
        renderOrder={2}
        onPointerOver={(e) => {
          // hover is a desktop affordance only; touch uses the tap below
          if (e.pointerType === "touch" || !facing.current) return;
          e.stopPropagation();
          setHovered(true);
          document.body.style.cursor = "pointer";
          onPick();
        }}
        onPointerOut={(e) => {
          if (e.pointerType === "touch") return;
          setHovered(false);
          document.body.style.cursor = "";
        }}
        onClick={activate}
      >
        <sphereGeometry args={[size, 12, 12]} />
        <meshBasicMaterial
          color={lit ? "#F2F0EC" : GLOBE_ACCENT}
          toneMapped={false}
        />
      </mesh>

      {lit ? (
        <mesh ref={ring} frustumCulled={false} renderOrder={1}>
          <ringGeometry args={[size * 2.1, size * 3.1, 28]} />
          <meshBasicMaterial
            color={GLOBE_ACCENT}
            transparent
            opacity={active ? 0.7 : 0.4}
            side={THREE.DoubleSide}
            toneMapped={false}
            depthWrite={false}
          />
        </mesh>
      ) : null}
    </group>
  );
}

/* -------------------------------------------------------------------------- */
/*  Scene                                                                     */
/* -------------------------------------------------------------------------- */
function SceneContent({
  markers,
  focused,
  setFocused,
  reducedMotion,
  dragRef,
  hoverRef,
}: {
  markers: Array<GlobeCity & { vec: THREE.Vector3 }>;
  focused: string | null;
  setFocused: (c: string | null) => void;
  reducedMotion: boolean;
  dragRef: React.MutableRefObject<DragState>;
  hoverRef: React.MutableRefObject<boolean>;
}) {
  const group = useRef<THREE.Group>(null);
  // Iberia faces the camera on the first frame; everything composes from here.
  const baseQuat = useMemo(() => europeFacingQuaternion(GLOBO_TILT), []);
  const targetQuat = useRef(baseQuat.clone());
  const started = useRef(false);

  // scratch objects — reused every frame, never allocated in the loop
  const dq = useMemo(() => new THREE.Quaternion(), []);
  const AXIS_RIGHT = useMemo(() => new THREE.Vector3(1, 0, 0), []);
  const AXIS_UP = useMemo(() => new THREE.Vector3(0, 1, 0), []);

  useEffect(() => {
    if (!focused) return;
    const m = markers.find((mk) => mk.city === focused);
    if (m) targetQuat.current = orientationQuaternion(m.vec, GLOBO_TILT);
  }, [focused, markers]);

  useFrame((_, delta) => {
    const g = group.current;
    if (!g) return;
    if (!started.current) {
      g.quaternion.copy(baseQuat);
      started.current = true;
    }

    const d = dragRef.current;
    if (d.active && d.moved) {
      // Trackball: each screen-delta becomes an incremental world-space
      // rotation composed onto the current quaternion — no Euler axes, no
      // gimbal lock, free spin over the poles in any direction.
      const k = 0.006;
      dq.setFromAxisAngle(AXIS_RIGHT, d.dy * k); // vertical drag
      g.quaternion.premultiply(dq);
      dq.setFromAxisAngle(AXIS_UP, d.dx * k); // horizontal drag
      g.quaternion.premultiply(dq);
      d.dx = 0;
      d.dy = 0;
    } else if (focused) {
      g.quaternion.slerp(targetQuat.current, Math.min(1, delta * 5));
    } else if (!reducedMotion && !hoverRef.current) {
      dq.setFromAxisAngle(AXIS_UP, delta * 0.06); // gentle auto-spin, world Y
      g.quaternion.premultiply(dq);
    }
  });

  return (
    <>
      {/* sparks are ambient background — they spin on their own axis */}
      <GlobeSparks count={48} spin={!reducedMotion} />

      {/* everything that must stay locked to the globe's surface — the
          wireframe, the continents, and the city markers — shares one
          rotating group */}
      <group ref={group}>
        <WireGlobe />
        {markers.map((m) => (
          <CityMarker
            key={m.city}
            position={m.vec}
            count={m.events.length}
            active={focused === m.city}
            onPick={() => setFocused(m.city)}
          />
        ))}
      </group>
    </>
  );
}

/* -------------------------------------------------------------------------- */
/*  Default export                                                            */
/* -------------------------------------------------------------------------- */
export default function GlobeExploreScene({ cities }: { cities: GlobeCity[] }) {
  const [focused, setFocused] = useState<string | null>(null);
  const [reducedMotion, setReducedMotion] = useState(false);
  const camZ = useMemo(cameraDistance, []);

  const markers = useMemo(
    () =>
      cities.map((c) => ({
        ...c,
        vec: latLngToVector3(c.lat, c.lng, MARKER_RADIUS),
      })),
    [cities],
  );

  const dragRef = useRef<DragState>({
    active: false,
    moved: false,
    lastX: 0,
    lastY: 0,
    dx: 0,
    dy: 0,
    travel: 0,
  });
  const hoverRef = useRef(false);
  // true → render at full rate (dragging, or easing a city to centre)
  const activeRef = useRef(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!focused) return;
    activeRef.current = true;
    const t = window.setTimeout(() => {
      activeRef.current = false;
    }, 700);
    return () => window.clearTimeout(t);
  }, [focused]);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReducedMotion(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  // Drag-to-rotate. Native listeners (pointerdown on the container, move/up
  // on window) so a mouse OR touch gesture is tracked identically and keeps
  // going even if the pointer leaves the canvas mid-drag.
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const onDown = (e: PointerEvent) => {
      if ((e.target as Element).closest?.("[data-city-card]")) return;
      const d = dragRef.current;
      d.active = true;
      d.moved = false;
      d.lastX = e.clientX;
      d.lastY = e.clientY;
      d.dx = 0;
      d.dy = 0;
      d.travel = 0;
      activeRef.current = true;
    };
    const onMove = (e: PointerEvent) => {
      const d = dragRef.current;
      if (!d.active) return;
      const mx = e.clientX - d.lastX;
      const my = e.clientY - d.lastY;
      d.lastX = e.clientX;
      d.lastY = e.clientY;
      d.travel += Math.hypot(mx, my);
      if (!d.moved && d.travel >= DRAG_THRESHOLD_PX) {
        d.moved = true;
        setFocused(null); // a real drag dismisses any open card
      }
      if (d.moved) {
        d.dx += mx;
        d.dy += my;
      }
    };
    const onUp = () => {
      dragRef.current.active = false;
      window.setTimeout(() => {
        if (!dragRef.current.active) activeRef.current = false;
      }, 350);
    };
    const onEnter = () => {
      hoverRef.current = true;
    };
    const onLeave = () => {
      hoverRef.current = false;
    };

    el.addEventListener("pointerdown", onDown);
    el.addEventListener("pointerenter", onEnter);
    el.addEventListener("pointerleave", onLeave);
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onUp);
    return () => {
      el.removeEventListener("pointerdown", onDown);
      el.removeEventListener("pointerenter", onEnter);
      el.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
    };
  }, [setFocused]);

  const focusedCity = focused
    ? cities.find((c) => c.city === focused) ?? null
    : null;

  return (
    <div
      ref={containerRef}
      className="ticket-stub relative h-[min(72vh,680px)] w-full touch-none select-none overflow-hidden border border-border-subtle bg-base"
    >
      <Canvas
        className="!absolute !inset-0 touch-none"
        dpr={[1, 1.4]}
        camera={{ position: [0, 0, camZ], fov: 40 }}
        gl={{ antialias: true, powerPreference: "default" }}
        onCreated={({ gl }) => gl.setClearColor(0x0a0908, 1)}
      >
        <FrameCap activeRef={activeRef} />
        <SceneContent
          markers={markers}
          focused={focused}
          setFocused={setFocused}
          reducedMotion={reducedMotion}
          dragRef={dragRef}
          hoverRef={hoverRef}
        />
      </Canvas>

      <p className="pointer-events-none absolute left-4 top-4 font-mono text-[10px] uppercase tracking-data text-dim">
        Arrastra para girar · toca una ciudad
      </p>

      {focusedCity ? (
        <div className="pointer-events-none absolute inset-x-3 bottom-3 flex justify-center md:inset-auto md:right-4 md:top-1/2 md:-translate-y-1/2 md:block">
          <CityEventCard
            city={focusedCity.city}
            events={focusedCity.events}
            onClose={() => setFocused(null)}
          />
        </div>
      ) : null}
    </div>
  );
}
