"use client";

import { RoundedBox, useCursor } from "@react-three/drei";
import { useFrame, useThree, type ThreeEvent } from "@react-three/fiber";
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import {
  CanvasTexture,
  Group,
  RepeatWrapping,
  SRGBColorSpace,
  Vector3,
  type Texture,
} from "three";
import { fullName, profile, type ExhibitId, type StationId } from "../lib/exhibits";

type Point = [number, number, number];
type View = { position: Point; target: Point };

export const galleryViews: Record<StationId, View> = {
  overview: { position: [8.25, 5.1, 13.65], target: [0.15, 2.15, -2.0] },
  work: { position: [-3.85, 2.32, 6.12], target: [-4.28, 1.58, 1.34] },
  skills: { position: [-4.43, 2.78, 1.08], target: [-4.51, 2.51, -5.37] },
  sound: { position: [4.57, 3.03, 5.87], target: [2.84, 1.16, 2.16] },
};

const chalk = "#d5c2a1";
const limestone = "#b6a58a";
const lightStone = "#ecddc4";
const blue = "#1631bb";
const deepBlue = "#091e76";
const carbon = "#181a1e";
const frameBlack = "#2b2420";

function canvasTexture(width: number, height: number, paint: (ctx: CanvasRenderingContext2D) => void) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d");
  if (context) paint(context);

  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

function seededNoise(seed: number) {
  return () => {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}

function makeStone() {
  const size = 384;
  const random = seededNoise(913);
  const texture = canvasTexture(size, size, (ctx) => {
    const image = ctx.createImageData(size, size);
    for (let y = 0; y < size; y++) {
      const sediment = Math.sin(y / 2.6) * 2 + Math.cos(y / 24) * 3;
      for (let x = 0; x < size; x++) {
        const index = (y * size + x) * 4;
        const shade = 232 + sediment + Math.sin(x / 27 + y / 19) * 2 + random() * 13;
        image.data[index] = shade;
        image.data[index + 1] = shade;
        image.data[index + 2] = shade;
        image.data[index + 3] = 255;
      }
    }
    ctx.putImageData(image, 0, 0);

    for (let i = 0; i < 3200; i++) {
      ctx.fillStyle = random() > 0.43 ? "#62595116" : "#fff7eb2b";
      ctx.fillRect(random() * size, random() * size, 0.6 + random() * 3.6, 0.35 + random() * 0.85);
    }
  });
  texture.wrapS = texture.wrapT = RepeatWrapping;
  return texture;
}

function makeScreen() {
  return canvasTexture(1024, 608, (ctx) => {
    ctx.fillStyle = "#11183b";
    ctx.fillRect(0, 0, 1024, 608);
    ctx.strokeStyle = "#b5beb428";
    for (let x = 0; x <= 1024; x += 32) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, 608);
      ctx.stroke();
    }
    for (let y = 0; y <= 608; y += 32) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(1024, y);
      ctx.stroke();
    }

    ctx.strokeStyle = "#aabbff";
    ctx.lineWidth = 1.7;
    for (let i = 0; i < 30; i++) {
      ctx.beginPath();
      for (let a = 0; a <= 180; a++) {
        const t = (a / 180) * Math.PI * 2;
        const radius = 100 + 25 * Math.cos(3 * t + i / 21);
        const x = 708 + Math.cos(t) * radius + i * 4.5;
        const y = 305 + Math.sin(t) * radius * 1.55 - i * 3.8;
        if (a === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.closePath();
      ctx.stroke();
    }

    ctx.fillStyle = "#dce2ff";
    ctx.font = "22px monospace";
    ctx.fillText(fullName.toUpperCase(), 51, 68);
    ctx.fillText("REACT  /  NEXT.JS  /  NODE.JS", 51, 548);
    ctx.font = "bold 78px sans-serif";
    ctx.fillText("Full Stack", 45, 288);
    ctx.fillText("Developer", 45, 362);
    ctx.fillStyle = "#d9dd88";
    ctx.fillRect(51, 448, 58, 5);
    ctx.fillRect(951, 51, 15, 15);
  });
}

function makeTypesetMark(top: string, bottom: string, color: string, background?: string) {
  return canvasTexture(768, 236, (ctx) => {
    if (background) {
      ctx.fillStyle = background;
      ctx.fillRect(0, 0, 768, 236);
    }
    ctx.fillStyle = color;
    ctx.font = "bold 77px sans-serif";
    ctx.fillText(top, 29, 105);
    ctx.font = "26px monospace";
    ctx.fillText(bottom, 34, 176);
  });
}

function Block({
  at,
  size,
  color,
  texture,
  cast = true,
  metalness = 0,
}: {
  at: Point;
  size: Point;
  color: string;
  texture?: Texture;
  cast?: boolean;
  metalness?: number;
}) {
  return (
    <mesh position={at} castShadow={cast} receiveShadow>
      <boxGeometry args={size} />
      <meshStandardMaterial color={color} map={texture} metalness={metalness} roughness={0.85} />
    </mesh>
  );
}

function Mark({ at, width, texture }: { at: Point; width: number; texture: Texture }) {
  return (
    <mesh position={at}>
      <planeGeometry args={[width, width * (236 / 768)]} />
      <meshBasicMaterial map={texture} transparent depthWrite={false} toneMapped={false} />
    </mesh>
  );
}

function Architecture({ stone, hallMark }: { stone: Texture; hallMark: Texture }) {
  return (
    <>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.29, 0]} receiveShadow>
        <planeGeometry args={[140, 140]} />
        <meshStandardMaterial color="#c8b79e" roughness={1} />
      </mesh>
      <Block at={[0, -0.19, -1.1]} size={[16.3, 0.2, 12.5]} color="#6f6454" />
      <Block at={[0, -0.069, -1.1]} size={[16.45, 0.138, 12.6]} color={lightStone} texture={stone} />
      <Block at={[-1.39, 2.97, -5.76]} size={[13.55, 5.94, 0.66]} color={chalk} texture={stone} />
      <Block at={[-8.18, 2.2, -4.2]} size={[0.65, 4.4, 3.43]} color={lightStone} texture={stone} />
      <Block at={[-7.75, 3.77, -5.31]} size={[0.85, 4.66, 0.32]} color={lightStone} texture={stone} />
      <Block at={[-1.9, 5.9, -5.43]} size={[11.45, 0.42, 0.78]} color={lightStone} texture={stone} />
      <Block at={[-0.6, 6.23, -6.06]} size={[8.75, 0.41, 0.85]} color={chalk} texture={stone} />
      <Block at={[3.3, 6.34, -6.25]} size={[4.4, 0.89, 1.24]} color={lightStone} texture={stone} />
      <Block at={[-1.25, 0.14, -5.355]} size={[13.85, 0.28, 0.18]} color={limestone} texture={stone} />

      {/* Stone control joints stop at the edge of the free-standing deck. */}
      {[-6, -4, -2, 0, 2, 4, 6].map((x) => (
        <Block key={x} at={[x, 0.002, -1.1]} size={[0.017, 0.003, 12.55]} color="#b6aa96" cast={false} />
      ))}
      {[-5, -3, -1, 1, 3].map((z) => (
        <Block key={z} at={[0, 0.002, z]} size={[16.39, 0.003, 0.016]} color="#b6aa96" cast={false} />
      ))}
      {[1.1, 3.47, 5.25].map((y) => (
        <Block key={y} at={[-1.49, y, -5.423]} size={[13.09, 0.012, 0.008]} color="#a6977e" cast={false} />
      ))}
      {[-6.9, -5.08, -3.29, -1.49, 0.31].map((x) => (
        <Block key={x} at={[x, 2.967, -5.423]} size={[0.012, 5.93, 0.006]} color="#a6977e" cast={false} />
      ))}
      {[-6.83, -5.2, -3.6, -2.15, -0.51, 1.09].map((x) => (
        <Block key={x} at={[x, 4.93, -5.29]} size={[0.03, 0.03, 0.17]} color="#958570" cast={false} />
      ))}

      {/* A pigment-saturated passage with separate structural sides, soffit and set-back reveal. */}
      <Block at={[2.95, 2.13, -3.235]} size={[0.94, 4.26, 4.47]} color={blue} texture={stone} />
      <Block at={[6.03, 2.13, -3.235]} size={[1.25, 4.26, 4.47]} color={blue} texture={stone} />
      <Block at={[4.57, 4.61, -3.235]} size={[4.2, 1.12, 4.47]} color={blue} texture={stone} />
      <Block at={[4.39, 0.055, -3.27]} size={[2.28, 0.11, 4.48]} color={deepBlue} texture={stone} />
      <Block at={[4.39, 2.13, -5.36]} size={[2.19, 4.26, 0.17]} color={deepBlue} texture={stone} />
      <Block at={[4.39, 3.93, -4.8]} size={[2.02, 0.13, 0.11]} color="#7294f2" />
      <Block at={[4.41, 4.18, -0.991]} size={[2.05, 0.025, 0.017]} color="#7b92f8" cast={false} />
      <Block at={[4.43, 3.936, -3.82]} size={[1.91, 0.05, 0.106]} color="#b9caff" />
      <pointLight position={[4.43, 3.77, -3.82]} color="#8ba8ff" intensity={19} decay={2} distance={7} />
      <mesh position={[4.43, 3.903, -3.81]}>
        <boxGeometry args={[1.89, 0.024, 0.073]} />
        <meshBasicMaterial color="#c8d9ff" toneMapped={false} />
      </mesh>
      <Mark at={[3.02, 3.62, -0.994]} width={0.66} texture={hallMark} />

      {/* The exterior stairs lead to a high landing alongside the cobalt volume. */}
      {Array.from({ length: 9 }, (_, step) => {
        const height = 0.19 + step * 0.187;
        const depth = 0.43;
        const z = 2.55 - step * depth;
        return (
          <group key={step}>
            <Block at={[6.36, height / 2, z]} size={[2.27, height, depth + 0.012]} color={chalk} texture={stone} />
            <Block at={[6.36, height - 0.024, z + 0.018]} size={[2.32, 0.048, depth + 0.045]} color={lightStone} texture={stone} />
          </group>
        );
      })}
      <Block at={[7.15, 0.842, -2.91]} size={[1.68, 1.684, 3.35]} color={chalk} texture={stone} />
      <Block at={[7.15, 1.68, -2.91]} size={[1.76, 0.09, 3.36]} color={lightStone} texture={stone} />

      <Block at={[-7.67, 0.21, 1.61]} size={[0.8, 0.42, 4.22]} color={limestone} texture={stone} />
      <Block at={[-7.67, 0.445, 1.61]} size={[0.89, 0.08, 4.27]} color={chalk} texture={stone} />
      <Block at={[1.57, 0.17, -1.94]} size={[1.24, 0.34, 2.38]} color={limestone} texture={stone} />
      <Block at={[1.57, 0.365, -1.94]} size={[1.33, 0.06, 2.47]} color={chalk} texture={stone} />
    </>
  );
}

function Exhibit({
  id,
  active,
  children,
  onSelect,
  lamp,
}: {
  id: ExhibitId;
  active: boolean;
  children: ReactNode;
  onSelect: (id: ExhibitId) => void;
  lamp: Point;
}) {
  const [hovered, setHovered] = useState(false);
  const canvas = useThree(({ gl }) => gl.domElement);
  useCursor(hovered, "pointer", "inherit", canvas);

  function select(event: ThreeEvent<MouseEvent>) {
    event.stopPropagation();
    if (event.delta < 6) onSelect(id);
  }

  return (
    <group
      onClick={select}
      onPointerOver={(event) => {
        event.stopPropagation();
        setHovered(true);
      }}
      onPointerOut={() => setHovered(false)}
    >
      <pointLight
        position={lamp}
        color={id === "work" ? "#9fb7ff" : "#ffe7c5"}
        intensity={hovered ? 7.5 : active ? 3.5 : 0.4}
        distance={3.3}
        decay={2}
      />
      {children}
    </group>
  );
}

function Work({ screen, mark, stone }: { screen: Texture; mark: Texture; stone: Texture }) {
  return (
    <group position={[-4.27, 0, 1.35]} rotation={[0, 0.2, 0]}>
      <Block at={[0, 0.09, -0.07]} size={[2.35, 0.18, 1.13]} color={limestone} texture={stone} />
      <Block at={[0, 0.2, -0.07]} size={[2.45, 0.06, 1.2]} color={lightStone} texture={stone} />
      <Block at={[0, 0.73, -0.13]} size={[0.29, 1.12, 0.27]} color={carbon} metalness={0.24} />
      <Block at={[0, 0.96, -0.12]} size={[0.71, 0.36, 0.27]} color="#2c2c31" />
      <RoundedBox args={[3.45, 2.07, 0.245]} radius={0.048} smoothness={2} position={[0, 1.7, 0.005]} castShadow receiveShadow>
        <meshStandardMaterial color={carbon} roughness={0.63} metalness={0.3} />
      </RoundedBox>
      <mesh position={[0, 1.72, 0.13]}>
        <planeGeometry args={[3.3, 1.959]} />
        <meshBasicMaterial map={screen} toneMapped={false} />
      </mesh>
      <Block at={[1.144, 0.72, 0.132]} size={[0.038, 0.015, 0.01]} color="#bde272" cast={false} />
      <Mark at={[0, 0.137, 0.497]} width={0.64} texture={mark} />
    </group>
  );
}

function SkillsWall({ mark }: { mark: Texture }) {
  return (
    <>
      <Mark at={[-4.88, 3.815, -5.404]} width={3.25} texture={mark} />
      {[-6.39, -4.53, -2.67].map((x, index) => (
        <group key={x} position={[x, 2.38, -5.374]}>
          <Block at={[0, 0, -0.014]} size={[1.69, 1.39, 0.11]} color={frameBlack} />
          <Block at={[0, 0, 0.045]} size={[1.592, 1.292, 0.026]} color="#e7dfcf" cast={false} />
          <Block at={[0, 0.025, 0.062]} size={[1.445, 1.085, 0.007]} color={index === 1 ? "#6c6859" : "#394146"} cast={false} />
          <SkillCard index={index} />
          <Block at={[0.61, -0.885, -0.015]} size={[0.345, 0.12, 0.035]} color="#d9cdba" />
          <Block at={[0, 1.06, 0.16]} size={[0.42, 0.058, 0.15]} color={carbon} />
          <mesh position={[0, 1.028, 0.196]}>
            <boxGeometry args={[0.29, 0.025, 0.046]} />
            <meshBasicMaterial color="#ffe8b9" toneMapped={false} />
          </mesh>
        </group>
      ))}
    </>
  );
}

function SkillCard({ index }: { index: number }) {
  const texture = useMemo(() => canvasTexture(640, 480, (ctx) => {
    const skill = profile.PHOTOS[index];
    ctx.fillStyle = [deepBlue, blue, carbon][index];
    ctx.fillRect(0, 0, 640, 480);
    ctx.fillStyle = "#d9dd88";
    ctx.font = "bold 130px monospace";
    ctx.fillText(["</>", "{ }", "SQL"][index], 40, 160);
    ctx.fillStyle = "#fff9ed";
    ctx.font = "bold 67px sans-serif";
    ctx.fillText(skill.caption, 40, 340, 560);
    ctx.font = "32px monospace";
    ctx.fillText(skill.tags.slice(0, 3).join(" · "), 42, 414, 558);
  }), [index]);
  useEffect(() => () => texture.dispose(), [texture]);
  return (
    <mesh position={[0, 0.025, 0.07]}>
      <planeGeometry args={[1.445, 1.085]} />
      <meshStandardMaterial map={texture} color="#fff9ed" roughness={0.85} />
    </mesh>
  );
}

function Turntable({ playing, mark, stone }: { playing: boolean; mark: Texture; stone: Texture }) {
  const record = useRef<Group>(null);
  useFrame((_, delta) => {
    if (playing && record.current) record.current.rotation.y += Math.min(delta, 0.05) * 1.46;
  });

  return (
    <group position={[2.57, 0, 2.08]} rotation={[0, 0.13, 0]}>
      <Block at={[0, 0.045, 0]} size={[2.09, 0.09, 1.57]} color="#8b7f6b" />
      <Block at={[0, 0.535, 0]} size={[1.92, 0.98, 1.45]} color={chalk} texture={stone} />
      <Block at={[0, 1.032, 0]} size={[2.045, 0.08, 1.57]} color={lightStone} texture={stone} />
      <Mark at={[0.008, 0.732, 0.727]} width={0.79} texture={mark} />
      <RoundedBox args={[1.62, 0.128, 1.11]} radius={0.04} smoothness={2} position={[0, 1.15, -0.06]} castShadow receiveShadow>
        <meshStandardMaterial color={carbon} roughness={0.52} metalness={0.18} />
      </RoundedBox>
      <Block at={[0, 1.221, -0.06]} size={[1.55, 0.024, 1.034]} color="#4b4035" />
      <group position={[-0.22, 1.249, -0.09]} ref={record}>
        <mesh castShadow receiveShadow>
          <cylinderGeometry args={[0.466, 0.467, 0.038, 64]} />
          <meshStandardMaterial color="#07060b" roughness={0.39} metalness={0.26} />
        </mesh>
        {[0.42, 0.4, 0.375, 0.354, 0.334, 0.319, 0.291, 0.27, 0.249, 0.226].map((radius) => (
          <mesh key={radius} position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[radius, radius + 0.0027, 64]} />
            <meshStandardMaterial color="#27262b" metalness={0.36} roughness={0.38} />
          </mesh>
        ))}
        <mesh position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[0.124, 36]} />
          <meshStandardMaterial color="#c27246" roughness={0.91} />
        </mesh>
        <Block at={[0.032, 0.022, 0.049]} size={[0.08, 0.004, 0.024]} color="#292421" cast={false} />
        <mesh position={[0, 0.028, 0]}>
          <cylinderGeometry args={[0.013, 0.013, 0.037, 12]} />
          <meshStandardMaterial color="#c6b69d" metalness={0.51} roughness={0.52} />
        </mesh>
      </group>
      <group position={[0.494, 1.257, -0.41]} rotation={[0, playing ? -0.32 : 0.075, 0]}>
        <mesh castShadow>
          <cylinderGeometry args={[0.077, 0.085, 0.079, 24]} />
          <meshStandardMaterial color="#857669" roughness={0.48} metalness={0.54} />
        </mesh>
        <Block at={[0, 0.058, 0.29]} size={[0.029, 0.031, 0.58]} color="#bdb5a9" metalness={0.65} />
        <Block at={[0, 0.045, 0.59]} size={[0.065, 0.041, 0.097]} color={carbon} />
      </group>
      {[-0.55, 0.5, 0.65].map((x) => (
        <mesh position={[x, 1.245, 0.373]} key={x}>
          <cylinderGeometry args={[0.034, 0.037, 0.034, 16]} />
          <meshStandardMaterial color={x < 0 ? "#d19b61" : "#aca498"} roughness={0.58} metalness={0.24} />
        </mesh>
      ))}

      <group position={[1.65, 0, -0.47]}>
        <Block at={[0, 0.415, 0]} size={[0.74, 0.83, 0.69]} color={carbon} />
        <Block at={[0, 0.414, 0.344]} size={[0.67, 0.769, 0.036]} color="#343136" />
        {[0.32, 0.621].map((y) => (
          <mesh key={y} position={[0, y, 0.365]}>
            <circleGeometry args={[y < 0.5 ? 0.194 : 0.086, 30]} />
            <meshStandardMaterial color="#151518" roughness={0.75} />
          </mesh>
        ))}
        <mesh position={[0, 0.32, 0.368]}>
          <circleGeometry args={[0.127, 28]} />
          <meshStandardMaterial color="#4a4543" roughness={0.51} />
        </mesh>
      </group>
    </group>
  );
}

export function GalleryWorld({ station, onSelect, playing }: {
  station: StationId;
  onSelect: (id: ExhibitId) => void;
  playing: boolean;
}) {
  const sunlightTarget = useMemo(() => new Vector3(-1.3, 0.2, -2.3), []);
  const artwork = useMemo(() => ({
    stone: makeStone(),
    screen: makeScreen(),
    hallMark: makeTypesetMark("H / 01", "KERALA, INDIA", "#c1ceff"),
    webMark: makeTypesetMark("01 / WEB", "SELECTED WORK", "#262629"),
    skillsMark: makeTypesetMark("Skills", "02 / FULL STACK DEVELOPMENT", "#302921"),
    soundMark: makeTypesetMark("03 / SOUND", "LISTENING EDITIONS", "#262629"),
  }), []);

  useEffect(() => () => {
    Object.values(artwork).forEach((texture) => texture.dispose());
  }, [artwork]);

  return (
    <>
      <color attach="background" args={["#d7cab4"]} />
      <fog attach="fog" args={["#d7cab4", 23, 56]} />
      <hemisphereLight color="#fff7e5" groundColor="#9c8b78" intensity={1.46} />
      <directionalLight color="#bac8ff" position={[7, 4, -6]} intensity={0.42} />
      <directionalLight
        castShadow
        position={[-4.7, 9.8, 5.9]}
        color="#ffe4bc"
        intensity={2.75}
        shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-13.5}
        shadow-camera-right={13.5}
        shadow-camera-top={12.5}
        shadow-camera-bottom={-12.5}
        shadow-camera-near={0.5}
        shadow-camera-far={38}
        shadow-bias={-0.0006}
        shadow-normalBias={0.026}
        onUpdate={(light) => {
          light.target.position.copy(sunlightTarget);
          light.target.updateMatrixWorld();
        }}
      />
      <Architecture stone={artwork.stone} hallMark={artwork.hallMark} />
      <Exhibit id="work" lamp={[-4.15, 1.96, 2.12]} active={station === "work"} onSelect={onSelect}>
        <Work screen={artwork.screen} mark={artwork.webMark} stone={artwork.stone} />
      </Exhibit>
      <Exhibit id="skills" lamp={[-4.51, 2.81, -4.48]} active={station === "skills"} onSelect={onSelect}>
        <SkillsWall mark={artwork.skillsMark} />
      </Exhibit>
      <Exhibit id="sound" lamp={[2.58, 1.76, 2.06]} active={station === "sound"} onSelect={onSelect}>
        <Turntable playing={playing} mark={artwork.soundMark} stone={artwork.stone} />
      </Exhibit>
    </>
  );
}
