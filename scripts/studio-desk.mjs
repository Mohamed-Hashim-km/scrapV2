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

export function createStudioDesk(THREE, parts, makeDisplay, makeDeveloper) {
  const { group: desk, build, box, cylinder, lit, add, block, disc } = parts(THREE, "Development workstation");
  const ink = "#111928", slate = "#38475d", alloy = "#a7bac9", white = "#f5efdc";
  const yellow = "#ffc732", mint = "#58f5cc", lilac = "#be9dff";
  const ring = new THREE.TorusGeometry(0.43, 0.07, 8, 32);
  const dome = new THREE.SphereGeometry(0.5, 20, 12);

  // The swept back lets the desk turn in the corner.
  // Round every corner by the given distance along both adjoining edges.
  function slab(points, thickness, radius, bevel) {
    const shape = new THREE.Shape();
    const corners = points.map(([x, y]) => new THREE.Vector2(x, y));
    corners.forEach((point, i) => {
      const towards = index => point.clone().addScaledVector(
        corners[index].clone().sub(point).normalize(), radius);
      const start = towards((i + points.length - 1) % points.length);
      const end = towards((i + 1) % points.length);
      if (i) shape.lineTo(start.x, start.y);
      else shape.moveTo(start.x, start.y);
      shape.quadraticCurveTo(point.x, point.y, end.x, end.y);
    });
    shape.closePath();
    return new THREE.ExtrudeGeometry(shape, {
      depth: thickness - 2 * bevel, bevelSize: bevel, bevelThickness: bevel,
      curveSegments: 4, bevelSegments: 2,
    }).translate(0, 0, bevel - thickness / 2);
  }
  const flat = [-Math.PI / 2, 0, 0];
  const outline = [[-1, .79], [1, .79], [2.74, -.03], [2.74, -1.27],
    [1.9, -1.27], [.97, -.79], [-.97, -.79], [-1.9, -1.27], [-2.74, -1.27], [-2.74, -.03]];
  const surface = slab(outline, .096, .155, .014);
  add(surface, "#bd7142", [0, 1.23, 0], [1, 1, 1], flat);
  add(surface, "#edb775", [0, 1.268, 0], [1.001, 1.001, .58], flat);
  add(surface, "#243348", [0, 1.297, 0], [.984, .97, .07], flat);
  add(surface, ink, [0, 1.166, 0], [.98, .96, .4], flat);

  for (const side of [-1, 1]) {
    const x = 2.24 * side;
    block(ink, x, .059, .61, .255, .107, 1.26);
    block(slate, x, .422, .55, .2, .62, .244);
    block(ink, x, .697, .55, .213, .062, .25);
    block(alloy, x, .93, .55, .156, .43, .198);
    block(ink, x, 1.105, .54, .255, .1, 1);
    for (const z of [.08, 1.14]) block(slate, x, .018, z, .206, .036, .12);
  }
  // Vented PC with two illuminated intake fans, inset power switch and feet.
  block(ink, 1.52, .042, .41, .47, .084, .79);
  block(slate, 1.52, .57, .41, .6, .972, .91);
  block(ink, 1.52, .57, .873, .55, .925, .02);
  for (const y of [.344, .755]) {
    disc(slate, 1.52, y, .895, .389, .021);
    add(ring, mint, [1.52, y, .914], [.331, .331, .095], undefined, lit);
    disc(ink, 1.52, y, .913, .253, .018);
    for (let i = 0; i < 7; i++) {
      const a = i * Math.PI * 2 / 7;
      add(dome, slate, [1.52 + Math.sin(a) * .079, y + Math.cos(a) * .079, .928],
        [.044, .097, .013], [0, 0, .57 - a]);
    }
    disc(alloy, 1.52, y, .936, .074, .014);
  }
  add(box, yellow, [1.7, .997, .89], [.105, .026, .017], undefined, lit);

  // The three arms share a rear clamp. Offsets for every layer are measured along
  // the panel normal, so the angled screens never pass through their bezels.
  block(ink, 0, 1.33, -.68, .36, .06, .2);
  block(slate, 0, 1.895, -.684, .156, 1.14, .108);
  block(ink, 0, 2.164, -.68, 1.94, .129, .091);
  const panel = slab([[-1, -.585], [1, -.585], [1, .585], [-1, .585]], .086, .05, .009);
  const screen = new THREE.PlaneGeometry(1.928, 1.0845);
  const displays = [];
  function monitor(side, accent) {
    const yaw = -side * .611;
    const size = side ? .931 : 1.035;
    const x = side * (1.067 + Math.cos(yaw) * size);
    const z = -.51 + Math.abs(Math.sin(yaw)) * size;
    const y = side ? 2.364 : 2.428;
    const point = (dx, dy, dz) => [
      x + dx * Math.cos(yaw) + dz * Math.sin(yaw), y + dy,
      z - dx * Math.sin(yaw) + dz * Math.cos(yaw),
    ];
    if (side) {
      add(box, slate, point(0, -.2, -.12), [.15, .21, .21], [0, yaw, 0]);
      add(box, ink, point(-side * .492, -.2, -.157), [1.086, .127, .106], [0, yaw, 0]);
    }
    add(panel, slate, point(0, 0, -.067), [size, size, 1.06], [0, yaw, 0]);
    // A thin metallic lip lights up only on the targeted monitor.
    const rim = new THREE.Mesh(panel, new THREE.MeshBasicMaterial({ color: "#697b96", toneMapped: false }));
    rim.scale.set(size, size, .36);
    rim.rotation.y = yaw;
    rim.position.set(...point(0, 0, -.016));
    desk.add(rim);
    add(panel, ink, point(0, 0, .012), [.982 * size, .978 * size, .38], [0, yaw, 0]);
    add(box, accent, point(.84 * size, -.558 * size, .031), [.066, .011, .009], [0, yaw, 0], lit);
    const { material, switchFile } = makeDisplay(THREE, side, accent);
    const face = new THREE.Mesh(screen, material);
    face.name = "Code editor";
    face.scale.setScalar(size);
    face.position.set(...point(0, .004, .032));
    face.rotation.y = yaw;
    desk.add(face);
    displays.push({ face, rim, accent, side, switchFile });
  }
  monitor(-1, mint);
  monitor(0, yellow);
  monitor(1, lilac);
  // A slim, clip-on task light above the center monitor.
  block(ink, 0, 3.057, -.501, .207, .097, .192);
  block(slate, 0, 3.092, -.387, 1.48, .067, .12);
  add(box, "#fff2b3", [0, 3.064, -.324], [1.417, .024, .03], undefined, lit);

  // Split black and ivory keycaps, low-profile speakers and a ceramic mug.
  block("#0e1826", 0, 1.307, .396, 1.9, .014, .625);
  block(alloy, -.13, 1.344, .42, 1.134, .058, .416);
  block(ink, -.13, 1.374, .42, 1.116, .025, .404);
  for (let row = 0; row < 5; row++) {
    for (let col = 0; col < 14; col++) {
      const space = row === 4 && col >= 4 && col <= 9;
      if (space && col !== 4) continue;
      const color = space || (!row && !col) ? yellow : col % 13 && row < 4 ? white : slate;
      block(color, -.13 + (space ? 0 : col - 6.5) * .078, 1.401, .264 + row * .078,
        space ? .457 : .069, .036, .068);
    }
  }
  add(dome, white, [.61, 1.364, .411], [.179, .128, .275]);
  block(ink, .61, 1.421, .36, .018, .02, .057);
  for (const side of [-1, 1]) {
    const x = side * 1.21;
    block(ink, x, 1.513, .056, .302, .425, .323);
    disc(slate, x, 1.465, .225, .243, .026);
    disc(yellow, x, 1.465, .246, .176, .023);
    disc(ink, x, 1.465, .261, .081, .02);
    disc(alloy, x, 1.652, .227, .076, .031);
  }
  add(cylinder, ink, [1.698, 1.314, .85], [.395, .026, .395]);
  add(cylinder, yellow, [1.698, 1.467, .85], [.277, .283, .277]);
  add(cylinder, "#482c20", [1.698, 1.61, .85], [.239, .006, .239]);
  add(ring, yellow, [1.834, 1.468, .85], [.212, .215, .226]);
  // Field notebook and pencil on the opposite wing.
  block(ink, -1.884, 1.325, .84, .56, .048, .405);
  block(white, -1.884, 1.355, .84, .543, .036, .393);
  block("#467095", -1.884, 1.382, .84, .561, .021, .407);
  block(yellow, -1.696, 1.395, .84, .031, .01, .409);
  add(cylinder, yellow, [-1.934, 1.415, .853], [.036, .414, .036], [.26, 0, 1.57]);

  // Contact shadows stay attached to the moving furniture without extra lights.
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 128;
  const context = canvas.getContext("2d");
  const shade = context.createRadialGradient(64, 64, 0, 64, 64, 64);
  shade.addColorStop(0, "rgba(0, 0, 0, .7)");
  shade.addColorStop(.45, "rgba(0, 0, 0, .4)");
  shade.addColorStop(1, "rgba(0, 0, 0, 0)");
  context.fillStyle = shade;
  context.fillRect(0, 0, 128, 128);
  const shadow = new THREE.MeshBasicMaterial({
    map: new THREE.CanvasTexture(canvas), transparent: true, depthWrite: false,
  });
  const plane = new THREE.PlaneGeometry();
  function contact(x, z, w, d, y = .009) {
    add(plane, ink, [x, y, z], [w, d, 1], flat, shadow);
  }
  contact(0, 1.17, 1.84, 1.5);
  contact(1.52, .41, 1.24, 1.58);
  for (const side of [-1, 1]) {
    contact(2.24 * side, .61, .61, 2);
    contact(1.21 * side, .09, .63, .58, 1.303);
  }
  contact(1.698, .85, .58, .58, 1.303);
  for (let i = 0; i < 5; i++) {
    const angle = Math.PI * (1 + .4 * i);
    contact(.63 * Math.sin(angle), 1.16 + .63 * Math.cos(angle), .29, .23);
  }

  const developer = makeDeveloper(THREE, parts);
  desk.add(developer);
  build();
  // Exclude the instanced keycaps, fan blades and chair details from pointer
  // tests. Simple equivalent volumes let the hand and hair occlude the screens.
  desk.traverse(child => { if (child.isMesh) child.raycast = () => {}; });
  const invisible = new THREE.MeshBasicMaterial({ visible: false });
  function target(geometry, position, scale, rotation, monitor) {
    const mesh = new THREE.Mesh(geometry, invisible);
    mesh.position.set(...position);
    mesh.scale.set(...scale);
    mesh.rotation.set(...rotation);
    mesh.userData.monitor = monitor;
    desk.add(mesh);
  }
  for (const { face, side } of displays) {
    target(box, face.position.toArray(), [2.018 * face.scale.x, 1.19 * face.scale.y, .09], face.rotation.toArray(), side);
  }
  target(surface, [0, 1.254, 0], [1, 1, 2.45], flat);
  target(box, [0, 1.108, 1.18], [1.06, 1.23, .87], [0, 0, 0]);
  target(dome, [0, 2.02, 1.05], [.665, .565, .53], [0, 0, 0]);
  target(box, [1.52, .54, .41], [.61, 1.08, 1.03], [0, 0, 0]);
  for (const side of [-1, 1]) target(box, [side * 2.24, .58, .55], [.25, 1.16, .27], [0, 0, 0]);
  return { desk, displays, head: developer.getObjectByName("Head") };
}
