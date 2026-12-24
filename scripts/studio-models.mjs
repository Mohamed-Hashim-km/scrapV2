// The wall's UVs are in scene units, from 0 at the paving to 30 at the roof.
// Keep the plaster relief independent of the cool daylight on the facade.
export function createFacadeMaterial(T, plaster) {
  const swatch = document.createElement("canvas");
  swatch.width = 4;
  swatch.height = 256;
  const context = swatch.getContext("2d");
  const daylight = context.createLinearGradient(0, 0, 0, swatch.height);
  daylight.addColorStop(0, "#e5f2ff");
  daylight.addColorStop(.35, "#d1e7ff");
  daylight.addColorStop(.8, "#b2d0ee");
  daylight.addColorStop(1, "#91aecb");
  context.fillStyle = daylight;
  context.fillRect(0, 0, swatch.width, swatch.height);
  const map = new T.CanvasTexture(swatch);
  map.colorSpace = T.SRGBColorSpace;
  map.repeat.set(1 / 220, 1 / 30);
  return new T.MeshStandardMaterial({
    map, bumpMap: plaster, bumpScale: .055, side: T.BackSide, roughness: .9, metalness: 0,
  });
}

// A separate group for each side of the entrance lets the walkthrough cull
// the room while the doors are closed. All measurements use the scene's units.
export function createStudioSet(T, parts) {
  const ink = "#162439", slate = "#364662", porcelain = "#fff5df";
  const gold = "#ffca3a", mint = "#68f4ce";
  const outside = new T.Group(), inside = new T.Group();
  const place = (parent, model, x, y, z, yaw = 0, scale = 1) => {
    model.position.set(x, y, z);
    model.rotation.y = yaw;
    model.scale.setScalar(scale);
    parent.add(model);
  };

  function terminal() {
    const { add, box, block, lit, build } = parts(T, "Entrance terminal");
    // Bevel the case and inset the phosphor display into a stepped bezel.
    function casePart(w, h, depth, radius, y, z, color) {
      const shape = new T.Shape(), x = w / 2, b = h / 2;
      shape.moveTo(-x + radius, -b);
      shape.lineTo(x - radius, -b).quadraticCurveTo(x, -b, x, -b + radius);
      shape.lineTo(x, b - radius).quadraticCurveTo(x, b, x - radius, b);
      shape.lineTo(-x + radius, b).quadraticCurveTo(-x, b, -x, b - radius);
      shape.lineTo(-x, -b + radius).quadraticCurveTo(-x, -b, -x + radius, -b);
      const geometry = new T.ExtrudeGeometry(shape, {
        depth, curveSegments: 6, bevelThickness: 0.07, bevelSize: 0.07, bevelSegments: 3,
      });
      add(geometry, color, [0, y, z - depth], [1, 1, 1]);
    }
    block(ink, 0, 0.13, 0, 3.62, 0.26, 2.62);
    casePart(3.85, 1.77, 2.7, 0.1, 1.18, 1.35, slate);
    for (let i = -6; i <= 6; i++) block(ink, i * 0.24, 1.15, 1.43, 0.11, 1.16, 0.06);
    block("#ca8a4e", 0, 2.16, 0.63, 4.75, 0.18, 4.18);
    block("#ead3af", 0, 2.3, -0.1, 3.4, 0.16, 2.38);
    casePart(3.85, 4.36, 2.8, 0.28, 4.62, 1.3, porcelain);
    casePart(3.36, 2.71, 0.19, 0.26, 5.04, 1.46, "#8e938e");
    casePart(3.08, 2.42, 0.13, 0.34, 5.04, 1.54, "#092632");
    for (const dir of [-1, 1]) {
      add(box, mint, [-0.67, 5.04 + dir * 0.26, 1.622], [0.89, 0.2, 0.035],
        [0, 0, -dir * 0.68], lit);
    }
    add(box, gold, [0.51, 4.5, 1.622], [0.92, 0.17, 0.035], undefined, lit);
    block(ink, 0.82, 3.1, 1.39, 1.63, 0.11, 0.1);
    add(box, mint, [-1.34, 3.1, 1.39], [0.31, 0.17, 0.09], undefined, lit);
    for (let i = 0; i < 8; i++) block(slate, -1.99, 3.11, i * 0.24 - 1.02, 0.04, 0.75, 0.09);
    block("#bfc1ba", 0, 2.36, 2.03, 3.91, 0.22, 1.15);
    for (let i = 0; i < 13; i++) {
      for (let row = 0; row < 4; row++) {
        const space = row === 3 && i >= 3 && i < 10;
        if (space && i !== 3) continue;
        const key = i === 12 ? gold : i === 0 || space ? slate : porcelain;
        block(key, space ? 0 : (i - 6) * 0.28, 2.54, 1.64 + row * 0.26,
          space ? 1.93 : 0.24, 0.17, 0.225);
      }
    }
    return build();
  }

  // A folded blade with a bowed midrib, repeated at different heights
  // and angles to form the Kerala-inspired tropical planting.
  function planter(color) {
    const { add, cylinder, build } = parts(T, "Bird of paradise");
    add(new T.CylinderGeometry(1.46, 1.15, 2.55, 48), color, [0, 1.35, 0], [1, 1, 1]);
    add(cylinder, ink, [0, 0.07, 0], [2.24, 0.14, 2.24]);
    add(cylinder, color, [0, 2.61, 0], [3.04, 0.22, 3.04]);
    add(cylinder, "#412d26", [0, 2.73, 0], [2.74, 0.04, 2.74]);
    const leaf = new T.PlaneGeometry(1, 1, 2, 14);
    const pos = leaf.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const t = pos.getY(i) + 0.5, side = pos.getX(i);
      const width = Math.sin(t * Math.PI) ** 0.72;
      pos.setXYZ(i, side * width * 0.36, t - 0.48 * t ** 3,
        t * t * 0.57 + Math.abs(side) * width * 0.11);
    }
    leaf.computeVertexNormals();
    const foliage = new T.MeshStandardMaterial({ side: T.DoubleSide, roughness: 0.64 });
    const greens = ["#1d6745", "#3b9564", "#255345", "#76aa59"];
    for (let i = 0; i < 15; i++) {
      const angle = i * 2.4, length = 3.7 + (i % 4) * 0.53;
      const rise = 0.45 + i * 0.21, tilt = 0.51 - 0.081 * i;
      const dir = new T.Euler(tilt, angle, 0, "YXZ");
      const start = new T.Vector3(Math.sin(angle) * 0.27, 2.7, Math.cos(angle) * 0.27);
      const stem = new T.Vector3(0, rise, 0).applyEuler(dir);
      const rotation = dir.toArray();
      add(cylinder, "#508143", start.clone().addScaledVector(stem, 0.5).toArray(),
        [0.06, rise, 0.06], rotation);
      add(leaf, greens[i % 4], start.add(stem).toArray(), [length, length, length],
        rotation, foliage);
    }
    return build();
  }

  const facade = parts(T, "Studio facade");
  for (const side of [-1, 1]) {
    const x = 6.15 * side;
    facade.block(ink, x, 8.7, 25.18, 0.46, 2.32, 0.37);
    facade.add(facade.box, "#ffedbd", [x, 8.7, 25.39], [0.22, 1.94, 0.08], undefined, facade.lit);
    facade.block("#708aa5", side * 57.5, 0.25, 25.11, 105, 0.5, 0.21);
  }
  facade.block("#e0dfda", 0, 0.13, 25.69, 9.7, 0.25, 1.33);
  facade.block("#b7bdc3", 0, 0.07, 26.65, 10.45, 0.13, 0.73);
  // Paving joints extend into the camera foreground.
  for (let i = -10; i <= 10; i++) {
    facade.block("#abb3bc", i * 5, 0.023, 37.5, 0.029, 0.005, 25);
  }
  for (let i = 1; i <= 6; i++) {
    facade.block("#abb3bc", 0, 0.023, 25 + i * 3.7, 105, 0.005, 0.034);
  }
  outside.add(facade.build());
  const computer = terminal(), tall = planter(porcelain), small = planter(slate);
  outside.add(computer, tall, small);
  // Fit props around the fixed opening without changing the door's hit area.
  function fitEntrance(aspect) {
    const blend = T.MathUtils.smoothstep(aspect, 0.36, 1.15);
    const scale = 0.5 + 0.5 * blend;
    const offset = 6.53 + 1.95 * blend;
    computer.position.set(-offset, 0.03, 25.12 + 2.48 * scale);
    computer.rotation.y = 0.42;
    computer.scale.setScalar(scale);
    tall.position.set(offset, 0.03, 25.5 + 1.93 * scale);
    tall.rotation.y = 0.67;
    tall.scale.setScalar(scale);
    small.position.set(offset - 2.02 * scale, 0.03, 25.7 + 3.3 * scale);
    small.scale.setScalar(scale * 0.5);
  }

  place(inside, planter("#ced6d5"), -5.4, 0, -21.8, 1.3, 0.89);

  const rack = parts(T, "Network rack");
  rack.block(ink, 0, 2.79, 0, 4.72, 5.58, 3.72);
  rack.block("#c88958", 0, 5.64, 0, 4.83, 0.17, 3.84);
  for (let i = 0; i < 7; i++) {
    const y = 0.68 + i * 0.71;
    rack.block(slate, 0, y, 1.9, 4.19, 0.62, 0.18);
    for (let j = 0; j < 10; j++) rack.block(ink, j * 0.21 - 1.72, y, 2, 0.11, 0.36, 0.045);
    for (let j = 0; j < 3; j++) {
      rack.add(rack.box, i === j ? gold : mint, [1.05 + j * 0.28, y, 2], [0.15, 0.15, 0.06], undefined, rack.lit);
    }
  }
  place(inside, rack.build(), -21.51, 0, -5.1, 1.21);
  return { outside, inside, fitEntrance };
}
