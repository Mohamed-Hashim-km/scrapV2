"use client";

import { PerformanceMonitor, useProgress } from "@react-three/drei";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import gsap from "gsap";
import { Component, Suspense, useEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import { CatmullRomCurve3, Euler, MathUtils, PerspectiveCamera, Vector3 } from "three";
import type { ExhibitId, StationId, StopId } from "@/lib/exhibits";
import { GalleryWorld, galleryViews } from "./gallery-world";

export type Look = { x: number; y: number; dragX: number; dragY: number };

type SceneProps = {
  station: StationId;
  stop: StopId;
  look: RefObject<Look>;
  playing: boolean;
  reducedMotion: boolean;
  onSelect: (id: ExhibitId) => void;
  onReady: () => void;
  onUnavailable: () => void;
  onProgress: (value: number) => void;
};

function CameraWalkthrough({ station, stop, look, reducedMotion }: Pick<SceneProps, "station" | "stop" | "look" | "reducedMotion">) {
  const { camera, size } = useThree();
  const rig = useRef<{
    eye: Vector3;
    target: Vector3;
    offset: Euler;
    station: StationId | null;
  }>(null);
  if (rig.current === null) {
    rig.current = {
      eye: new Vector3(...galleryViews.overview.position),
      target: new Vector3(...galleryViews.overview.target),
      offset: new Euler(0, 0, 0, "YXZ"),
      station: null,
    };
  }

  useEffect(() => {
    const pose = rig.current;
    if (!pose || !(camera instanceof PerspectiveCamera)) return;

    const view = galleryViews[station];
    const eye = new Vector3(...view.position);
    const target = new Vector3(...view.target);
    const aspect = size.width / size.height;
    const destinationFov = MathUtils.clamp(43 + (1.35 - aspect) * 23, 39, 65);

    if (stop === "about") eye.x -= 1.25;
    if (stop === "contact") eye.x += 1.25;
    if (stop === "records") {
      eye.x += 0.85;
      target.x += 0.35;
    }

    const previous = pose.station;
    const duration = reducedMotion || !previous ? 0 : 1.42;
    pose.station = station;
    const journey = gsap.timeline({ defaults: { duration, ease: "power3.inOut" } });
    if (duration && previous !== station && (station === "photography" || previous === "photography")) {
      // Walk around the display wall between the two main exhibits.
      const route = new CatmullRomCurve3([pose.eye.clone(), new Vector3(-1, 3.75, 3), eye]);
      const progress = { value: 0 };
      journey.to(progress, {
        value: 1,
        onUpdate: () => { route.getPoint(progress.value, pose.eye); },
      }, 0);
    } else {
      journey.to(pose.eye, { x: eye.x, y: eye.y, z: eye.z }, 0);
    }
    journey.to(pose.target, { x: target.x, y: target.y, z: target.z }, 0);
    journey.to(camera, { fov: destinationFov, onUpdate: () => camera.updateProjectionMatrix() }, 0);

    return () => { journey.kill(); };
  }, [station, stop, camera, reducedMotion, size.height, size.width]);

  useFrame((_, delta) => {
    const pose = rig.current;
    if (!pose) return;
    const input = look.current;
    const yaw = reducedMotion ? 0 : input.dragX - input.x * 0.043;
    const pitch = reducedMotion ? 0 : input.dragY + input.y * 0.024;
    pose.offset.y = MathUtils.damp(pose.offset.y, yaw, 7, delta);
    pose.offset.x = MathUtils.damp(pose.offset.x, pitch, 7, delta);
    camera.position.copy(pose.eye);
    camera.lookAt(pose.target);
    camera.rotateY(pose.offset.y);
    camera.rotateX(pose.offset.x);
  }, -1);

  return null;
}

function SceneReady({ onReady }: Pick<SceneProps, "onReady">) {
  const notified = useRef(false);
  useFrame(() => {
    if (notified.current) return;
    notified.current = true;
    requestAnimationFrame(onReady);
  });
  return null;
}

function SceneUnavailable({ onUnavailable }: Pick<SceneProps, "onUnavailable">) {
  useEffect(onUnavailable, [onUnavailable]);
  return null;
}

function SceneProgress({ onProgress }: Pick<SceneProps, "onProgress">) {
  const progress = useProgress((state) => state.progress);
  useEffect(() => { onProgress(30 + progress * 0.62); }, [onProgress, progress]);
  return null;
}

class SceneBoundary extends Component<{ children: ReactNode; fallback: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }

  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}

export default function GalleryScene(props: SceneProps) {
  const { station, playing, onSelect, onProgress, onUnavailable } = props;
  const [dpr, setDpr] = useState(1.35);
  const [canRender] = useState(() => {
    const canvas = document.createElement("canvas");
    return Boolean(canvas.getContext("webgl2", { failIfMajorPerformanceCaveat: false }));
  });

  if (!canRender) return <SceneUnavailable onUnavailable={onUnavailable} />;

  const unavailable = <SceneUnavailable onUnavailable={onUnavailable} />;

  return (
    <SceneBoundary fallback={unavailable}>
      <SceneProgress onProgress={onProgress} />
      <Canvas
        dpr={[1, dpr]}
        shadows="percentage"
        camera={{ fov: 43, near: 0.15, far: 90, position: galleryViews.overview.position }}
        gl={{ antialias: true, powerPreference: "high-performance" }}
        fallback={unavailable}
      >
        {!props.reducedMotion && (
          <PerformanceMonitor
            bounds={() => [48, 58]}
            onDecline={() => setDpr(1)}
            onIncline={() => setDpr(1.35)}
            flipflops={3}
            onFallback={() => setDpr(1)}
          />
        )}
        <Suspense fallback={null}>
          <GalleryWorld station={station} onSelect={onSelect} playing={playing && !props.reducedMotion} />
          <SceneReady onReady={props.onReady} />
        </Suspense>
        <CameraWalkthrough {...props} />
      </Canvas>
    </SceneBoundary>
  );
}
