// These functions are serialized into the walkthrough. Share one draw call
// per shape/material combination even for whole rows of keys or status LEDs.
export function createParts(THREE, name) {
  const group = new THREE.Group();
  group.name = name;
  const matte = new THREE.MeshStandardMaterial({ roughness: 0.55, metalness: 0.12 });
  const lit = new THREE.MeshBasicMaterial({ toneMapped: false });
  const box = new THREE.BoxGeometry();
  const cylinder = new THREE.CylinderGeometry(0.5, 0.5, 1, 24);
  const face = Math.PI / 2;

  const batches = new Map();
  const part = new THREE.Object3D();
  function add(shape, color, position, size, rotation = [0, 0, 0], material = matte) {
    if (!batches.has(material)) batches.set(material, new Map());
    const shapes = batches.get(material);
    if (!shapes.has(shape)) shapes.set(shape, []);
    part.position.set(...position);
    part.scale.set(...size);
    part.rotation.set(...rotation);
    part.updateMatrix();
    shapes.get(shape).push({ color, matrix: part.matrix.clone() });
  }
  const block = (color, x, y, z, w, h, d) => add(box, color, [x, y, z], [w, h, d]);
  const disc = (color, x, y, z, diameter, depth) =>
    add(cylinder, color, [x, y, z], [diameter, depth, diameter], [face, 0, 0]);
  function build() {
    for (const [material, shapes] of batches) {
      for (const [geometry, parts] of shapes) {
        const mesh = new THREE.InstancedMesh(geometry, material, parts.length);
        parts.forEach(({ color, matrix }, index) => {
          mesh.setMatrixAt(index, matrix);
          mesh.setColorAt(index, new THREE.Color(color));
        });
        mesh.castShadow = mesh.receiveShadow = material === matte;
        group.add(mesh);
      }
    }
    return group;
  }
  return { group, build, box, cylinder, lit, add, block, disc };
}

export function createStudioDesk(THREE, parts) {
  const { group: desk, build, box, cylinder, lit, add, block, disc } = parts(THREE, "Development workstation");
  const ink = "#111822", slate = "#384453", alloy = "#bbc6cf", white = "#efeee7";
  const yellow = "#ffc732", mint = "#58f5cc";
  const ring = new THREE.TorusGeometry(0.43, 0.07, 8, 32);
  const dome = new THREE.SphereGeometry(0.5, 20, 12);

  // Oak top, laminated edge and telescoping steel legs. The upper face is at 1.30.
  block("#c07a44", 0, 1.235, 0, 4.6, 0.07, 1.56);
  block("#e8b172", 0, 1.285, 0, 4.6, 0.03, 1.56);
  block(ink, 0, 1.15, -0.34, 4.08, 0.1, 0.26);
  for (const side of [-1, 1]) {
    const x = 1.94 * side;
    block(ink, x, 0.047, 0, 0.23, 0.094, 1.31);
    block(slate, x, 0.405, 0, 0.196, 0.63, 0.23);
    block(ink, x, 0.705, 0, 0.202, 0.055, 0.236);
    block(alloy, x, 0.94, 0, 0.15, 0.42, 0.18);
    block(ink, x, 1.15, 0, 0.24, 0.1, 1.28);
  }

  // Compact tower with two backlit fans below the desk.
  block(ink, 1.4, 0.04, 0, 0.44, 0.08, 0.85);
  block(slate, 1.4, 0.565, 0, 0.57, 0.97, 1.03);
  block(ink, 1.4, 0.565, 0.52, 0.53, 0.93, 0.02);
  for (const y of [0.335, 0.745]) {
    disc(slate, 1.4, y, 0.54, 0.385, 0.02);
    add(ring, mint, [1.4, y, 0.55], [0.32, 0.32, 0.12], undefined, lit);
    disc(ink, 1.4, y, 0.56, 0.245, 0.02);
    disc(slate, 1.4, y, 0.575, 0.105, 0.02);
  }
  block(yellow, 1.56, 0.977, 0.535, 0.105, 0.027, 0.02);

  // The two canvases are painted once. Mipmaps keep the tiny type steady in motion.
  function display(isEditor) {
    const canvas = document.createElement("canvas");
    canvas.width = 1024;
    canvas.height = 576;
    const ctx = canvas.getContext("2d");
    const rect = (color, x, y, w, h) => {
      ctx.fillStyle = color;
      ctx.fillRect(x, y, w, h);
    };
    function text(label, color, x, y, size, font = "Consolas, monospace") {
      ctx.fillStyle = color;
      ctx.font = "bold " + size + "px " + font;
      ctx.fillText(label, x, y);
    }
    const blue = "#78cafa", pink = "#ff84b8", muted = "#899dbf";
    rect("#111c33", 0, 0, 1024, 576);
    rect("#303d5a", 0, 0, 1024, 65);
    ["#ff7167", yellow, mint].forEach((color, i) => {
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(37 + 36 * i, 32, 11, 0, Math.PI * 2);
      ctx.fill();
    });

    if (isEditor) {
      rect("#111c33", 158, 7, 256, 58);
      rect(blue, 158, 0, 256, 7);
      text("TS", blue, 176, 45, 30);
      text("server.ts", white, 231, 45, 30);
      const lines = [
        [[pink, "import "], [white, "{ db } "], [pink, "from "], [mint, '"./db";']],
        [],
        [[pink, "export async function "], [yellow, "projects"], [white, "() {"]],
        [[pink, "  return "], [white, "db.project."], [blue, "findMany"], [white, "({"]],
        [[blue, "    where"], [white, ": { published: "], [pink, "true"], [white, " },"]],
        [[blue, "    orderBy"], [white, ": { year: "], [mint, '"desc"'], [white, " }"]],
        [[white, "  });"]],
        [[white, "}"]],
      ];
      rect("#23365a", 70, 217, 954, 53);
      lines.forEach((line, i) => {
        const y = 125 + i * 54;
        text(String(i + 1), muted, 29, y, 30);
        let x = 97;
        for (const [color, token] of line) {
          text(token, color, x, y, 40);
          x += ctx.measureText(token).width;
        }
      });
      rect("#277dc5", 0, 528, 1024, 48);
      text("main", white, 32, 562, 28);
      text("TypeScript", white, 823, 562, 28);
    } else {
      text("localhost:3000", white, 378, 44, 30);
      rect(yellow, 0, 65, 1024, 315);
      text("</>", ink, 59, 273, 158);
      rect(ink, 402, 136, 5, 166);
      text("Hashim KM", ink, 461, 215, 82, "Inter, sans-serif");
      text("Full Stack Developer", ink, 463, 278, 38);
      text("> npm run dev", white, 45, 458, 44);
      text("Ready", mint, 46, 532, 44);
      rect(mint, 205, 495, 22, 41);
    }
    const map = new THREE.CanvasTexture(canvas);
    map.colorSpace = THREE.SRGBColorSpace;
    map.anisotropy = 4;
    return new THREE.MeshBasicMaterial({ map, toneMapped: false });
  }

  const screen = new THREE.PlaneGeometry(1.616, 0.909);
  for (const side of [-1, 1]) {
    const x = 0.87 * side;
    const yaw = -0.16 * side;
    block(alloy, x, 1.325, -0.32, 0.61, 0.05, 0.43);
    block(alloy, x, 1.76, -0.44, 0.145, 0.82, 0.12);
    add(box, slate, [x, 2.237, -0.345], [1.69, 1.03, 0.113], [0, yaw, 0]);
    add(box, ink, [x, 2.25, -0.29], [1.685, 0.995, 0.04], [0, yaw, 0]);
    const panel = new THREE.Mesh(screen, display(side < 0));
    panel.position.set(x + 0.08 * Math.sin(yaw), 2.26, -0.265);
    panel.rotation.y = yaw;
    desk.add(panel);

    const speakerX = 2.02 * side;
    block(white, speakerX, 1.635, -0.16, 0.39, 0.67, 0.39);
    block(ink, speakerX, 1.635, 0.04, 0.345, 0.625, 0.03);
    disc(slate, speakerX, 1.513, 0.065, 0.297, 0.028);
    disc(yellow, speakerX, 1.513, 0.085, 0.225, 0.026);
    disc(ink, speakerX, 1.513, 0.107, 0.094, 0.022);
    disc(alloy, speakerX, 1.795, 0.068, 0.112, 0.035);
    disc(ink, speakerX, 1.795, 0.09, 0.077, 0.02);
  }

  // Adjustable task light cantilevered over the code monitor.
  block(ink, -2.1, 1.35, -0.59, 0.21, 0.1, 0.21);
  block(alloy, -2.1, 1.945, -0.59, 0.06, 1.09, 0.06);
  add(box, slate, [-2.1, 2.735, -0.33], [0.075, 0.72, 0.075], [Math.PI / 4, 0, 0]);
  disc(yellow, -2.1, 2.48, -0.59, 0.136, 0.09);
  block(yellow, -1.31, 3, -0.065, 1.84, 0.093, 0.18);
  add(box, "#fff3cf", [-1.31, 2.949, -0.05], [1.69, 0.035, 0.16], undefined, lit);

  // Felt mat, compact mechanical keyboard, sculpted mouse and coffee cup.
  block(slate, -0.02, 1.307, 0.382, 2.16, 0.014, 0.644);
  block(ink, -0.21, 1.343, 0.393, 1.18, 0.058, 0.419);
  for (let row = 0; row < 5; row++) {
    for (let col = 0; col < 14; col++) {
      const space = row === 4 && col >= 4 && col <= 9;
      if (space && col !== 4) continue;
      const color = space || (row === 0 && col === 0) ? yellow : col % 13 ? white : alloy;
      block(color, -0.73 + (space ? 6.5 : col) * 0.08, 1.39, 0.236 + row * 0.079,
        space ? 0.471 : 0.071, 0.039, 0.069);
    }
  }
  add(dome, white, [0.704, 1.361, 0.4], [0.182, 0.111, 0.297]);
  block(ink, 0.704, 1.414, 0.348, 0.02, 0.018, 0.069);
  add(cylinder, yellow, [1.49, 1.432, 0.398], [0.245, 0.264, 0.245]);
  add(cylinder, "#42291e", [1.49, 1.565, 0.398], [0.207, 0.006, 0.207]);
  add(ring, yellow, [1.62, 1.439, 0.398], [0.19, 0.19, 0.22]);

  return build();
}
