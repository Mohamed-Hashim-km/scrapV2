// Each monitor owns a single canvas texture. Only redraw when a file changes.
export function createDisplay(THREE, side, accent) {
  const files = side < 0 ? [
    ["camera.ts", `import { Vector3 } from "three";

export function orbit(angle: number) {
  const radius = 6.4;
  const height = 4.2;
  const eye = new Vector3(
    Math.sin(angle) * radius,
    height,
    Math.cos(angle) * radius
  );

  return {
    position: eye,
    target: new Vector3(0, 1.5, 0)
  };
}`],
    ["motion.ts", `import { MathUtils } from "three";

const limit = Math.PI / 8;

export function swivel(
  current: number,
  delta: number,
  time: number
) {
  const angle = MathUtils.clamp(
    current + delta,
    -limit, limit
  );

  return MathUtils.damp(current, angle, 8, time);
}`],
  ] : side === 0 ? [
    ["Studio.tsx", `import { Canvas } from "@react-three/fiber";
import { Desk, Lights } from "./scene";

export function Studio() {
  const screens = [-1, 0, 1];

  return (
    <Canvas shadows>
      <Lights intensity={0.8} />
      <group position={[0, 1, 0]}>
        <Desk screens={screens} />
      </group>
    </Canvas>
  );
}`],
    ["Monitor.tsx", `import { useState } from "react";

export function Monitor() {
  const [on, setOn] = useState(true);
  const tint = on ? "#74e6ff" : "#112233";

  return (
    <mesh onClick={() => setOn(!on)}>
      <planeGeometry args={[1.92, 1.08]} />
      <meshBasicMaterial
        color={tint}
        toneMapped={false}
      />
    </mesh>
  );
}`],
  ] : [
    ["surface.glsl", `uniform vec3 uColor;
uniform float uTime;
varying vec2 vUv;

void main() {
  vec2 uv = vUv * 2.0 - 1.0;
  float radius = length(uv);
  float wave = sin(uTime + uv.x * 8.0);
  float glow = smoothstep(
    0.0, 1.0, 1.0 - radius
  );

  vec3 light = uColor * glow;
  light += 0.08 * wave;
  gl_FragColor = vec4(light, 1.0);
}`],
    ["vertex.glsl", `uniform float uTime;
uniform float uScale;
varying vec2 vUv;

void main() {
  vUv = uv;
  vec3 point = position;
  float phase = point.x * 4.0 + uTime;

  point.y += cos(phase) * uScale;
  point.z += sin(phase) * 0.01;

  gl_Position = projectionMatrix
    * modelViewMatrix
    * vec4(point, 1.0);
}`],
  ];

  const canvas = document.createElement("canvas");
  canvas.width = 1280;
  canvas.height = 720;
  const ctx = canvas.getContext("2d");
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 4;
  const material = new THREE.MeshBasicMaterial({ map, toneMapped: false });
  const ink = "#0b1220", paper = "#e0efff", muted = "#8294af";
  const cyan = "#6adcfb", pink = "#ff86c2", green = "#72edbb", gold = "#ffcb77", violet = "#c09cff";
  const sidebar = side === 0 ? 222 : 0;
  const x0 = sidebar + 82;
  const base = 100;
  const pitch = 38;
  const keyword = /^(const|let|import|export|from|return|function|void|uniform|varying)$/;
  const type = /^(number|vec[234]|float|true|false)$/;
  function color(token, next) {
    if (token.startsWith('"')) return green;
    if (keyword.test(token)) return pink;
    if (/^\d/.test(token) || type.test(token)) return violet;
    if (/^[A-Z]/.test(token) || (next === "(" && /^\w/.test(token))) return gold;
    if (/^[a-z]/.test(token)) return cyan;
    return paper;
  }
  function rect(fill, x, y, w, h) {
    ctx.fillStyle = fill;
    ctx.fillRect(x, y, w, h);
  }
  function text(content, fill, x, y, size) {
    ctx.fillStyle = fill;
    ctx.font = "bold " + size + 'px Consolas, "Courier New", monospace';
    ctx.fillText(content, x, y);
    return ctx.measureText(content).width;
  }
  function paint(active) {
    const [file, code] = files[active];
    const lines = code.split("\n");
    const current = [6, 8, 7][side + 1] + active;
    rect(ink, 0, 0, 1280, 720);
    rect("#202b3e", 0, 0, 1280, 60);
    ["#fc736c", gold, green].forEach((fill, i) => {
      ctx.fillStyle = fill;
      ctx.beginPath();
      ctx.arc(28 + i * 32, 30, 10, 0, Math.PI * 2);
      ctx.fill();
    });
    files.forEach(([label], index) => {
      const x = Math.max(sidebar, 132) + index * 336;
      if (index === active) {
        rect(ink, x, 0, 335, 60);
        rect(accent, x, 0, 335, 5);
      }
      text(label, index === active ? paper : muted, x + 21, 41, 31);
      text("×", muted, x + 290, 41, 30);
    });
    text("•••", muted, 1192, 41, 32);

    // A compact file explorer on the central display and full-width side editors.
    if (sidebar) {
      rect("#121d2f", 0, 60, sidebar, 626);
      text("EXPLORER", muted, 20, 102, 24);
      text("⌄ src", paper, 14, 152, 26);
      const entries = ["Studio.tsx", "Monitor.tsx", "scene.ts", "camera.ts", "motion.ts"];
      entries.forEach((name, i) => {
        const y = 201 + i * 45;
        if (name === file) rect("#293951", 0, y - 31, sidebar, 43);
        rect(i < 2 ? cyan : violet, 23, y - 14, 12, 12);
        text(name, name === file ? paper : "#a7bad6", 45, y, 24);
      });
      text("› shaders", muted, 16, 441, 25);
      text("› public", muted, 16, 486, 25);
    }

    const width = Math.min(32, Math.floor((1130 - x0) / (.61 * Math.max(...lines.map(line => line.length)))));
    rect("#1a2d46", sidebar, base + current * pitch - 29, 1146 - sidebar, pitch);
    rect("#26384f", x0 - 16, 60, 2, 626);
    rect("#101a2b", 1146, 60, 134, 626);
    lines.forEach((line, row) => {
      const y = base + row * pitch;
      text(String(row + 1).padStart(2), row === current ? paper : muted, sidebar + 15, y, 25);
      const tokens = line.match(/"[^"]*"|\w+(?:\.\d+)?|\s+|./g) ?? [];
      let x = x0;
      tokens.forEach((token, i) => {
        const fill = color(token, tokens[i + 1]);
        const advance = text(token, fill, x, y, width);
        if (token.trim()) rect(fill, 1156 + (x - x0) * .109, 82 + 8 * row, advance * .109, 4);
        x += advance;
      });
      if (row === current) rect(accent, x + 2, y - 25, 4, 31);
    });
    rect("#c6ddff1f", 1146, 69, 134, lines.length * 8 + 24);
    rect("#21354d", 0, 686, 1280, 34);
    rect(accent, 0, 686, 60, 34);
    text("><", ink, 15, 711, 23);
    text("main", paper, 80, 711, 23);
    text("Ln " + (current + 1) + "    Spaces: 2    UTF-8", paper, 603, 711, 23);
    text(side === 1 ? "GLSL" : "TypeScript", accent, 1090, 711, 23);
    map.needsUpdate = true;
  }

  let active = 0;
  paint(active);
  return {
    material,
    switchFile() {
      active = 1 - active;
      paint(active);
    },
  };
}
