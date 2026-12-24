// Desk-local coordinates. The developer faces -Z, with just the head on a
// separate pivot so it can turn towards a monitor without moving the hands.
export function createDeveloper(THREE, parts) {
  const body = parts(THREE, "Developer and chair");
  const head = parts(THREE, "Head");
  const { add, cylinder, disc } = body;
  const ink = "#101827", frame = "#25344c", fabric = "#394f69", steel = "#94a9c0";
  const blue = "#2854cb", trim = "#17388d", gold = "#ffc127", honey = "#d77812";
  const skin = "#bb683d", palm = "#d58451", denim = "#182c52", ivory = "#ffefd4";
  const ball = new THREE.SphereGeometry(0.5, 16, 12);

  // One soft-edged superellipsoid serves as both upholstery and clothing.
  // Transform normals too, keeping the highlights smooth across the UV seam.
  const soft = ball.clone();
  const { position, normal } = soft.attributes;
  const power = (x, p) => Math.sign(x) * Math.abs(x) ** p;
  for (let i = 0; i < position.count; i++) {
    const v = new THREE.Vector3().fromBufferAttribute(normal, i);
    position.setXYZ(i, ...v.toArray().map(x => power(x, 0.55) / 2));
    normal.setXYZ(i, ...v.fromArray(v.toArray().map(x => power(x, 1.45))).normalize().toArray());
  }
  const pad = (color, center, size, rotation) => add(soft, color, center, size, rotation);
  const oval = (color, center, size, rotation) => add(ball, color, center, size, rotation);
  const up = new THREE.Vector3(0, 1, 0);
  function span(color, start, end, width, overlap = 0, depth = width) {
    const a = new THREE.Vector3(...start), b = new THREE.Vector3(...end);
    const axis = b.clone().sub(a);
    const length = axis.length();
    const q = new THREE.Quaternion().setFromUnitVectors(up, axis.normalize());
    pad(color, a.lerp(b, 0.5).toArray(), [width, length + overlap, depth],
      new THREE.Euler().setFromQuaternion(q).toArray());
  }

  // Five-spoke swivel base with paired rubber wheels and a telescoping post.
  for (let i = 0; i < 5; i++) {
    const yaw = Math.PI * (1 + 0.4 * i), x = Math.sin(yaw), z = Math.cos(yaw);
    const point = (r, y) => [x * r, y, 1.16 + z * r];
    span(frame, point(0, 0.255), point(0.63, 0.155), 0.083, 0.04, 0.069);
    add(cylinder, ink, point(0.615, 0.145), [0.072, 0.1, 0.072]);
    for (const side of [-1, 1]) {
      const wheel = r => [x * 0.63 + z * side * r, 0.075, 1.16 + z * 0.63 - x * side * r];
      add(cylinder, ink, wheel(0.033), [0.147, 0.056, 0.147], [0, yaw, Math.PI / 2]);
      add(cylinder, fabric, wheel(0.062), [0.084, 0.009, 0.084], [0, yaw, Math.PI / 2]);
    }
  }
  add(cylinder, ink, [0, 0.31, 1.16], [0.18, 0.28, 0.18]);
  add(cylinder, steel, [0, 0.51, 1.16], [0.114, 0.18, 0.114]);
  pad(ink, [0, 0.627, 1.16], [0.81, 0.126, 0.74]);
  pad(frame, [0, 0.723, 1.16], [0.88, 0.155, 0.78]);
  // Reclined shell, cushion and a Y-shaped lumbar bracket.
  pad(ink, [0, 1.12, 1.534], [0.795, 0.674, 0.122], [0.13, 0, 0]);
  pad(fabric, [0, 1.135, 1.494], [0.759, 0.658, 0.191], [0.13, 0, 0]);
  span(ink, [0, 0.62, 1.39], [0, 0.71, 1.608], 0.134, 0.075);
  span(frame, [0, 0.718, 1.608], [0, 1.067, 1.625], 0.128, 0.095, 0.072);
  disc(ink, 0, 1.039, 1.644, 0.154, 0.059);
  disc(gold, 0, 1.039, 1.675, 0.083, 0.009);
  for (const s of [-1, 1]) {
    span(frame, [0, 1.033, 1.621], [s * 0.248, 1.235, 1.611], 0.076, 0.037);
    span(ink, [s * 0.356, 0.66, 1.154], [s * 0.486, 1.115, 1.154], 0.076, 0.065, 0.127);
    pad(frame, [s * 0.486, 1.139, 1.138], [0.14, 0.076, 0.488]);

    // Seated legs and sneakers, one foot slightly further forward.
    const footZ = 0.423 + s * 0.083;
    span(denim, [s * 0.148, 0.925, 1.21], [s * 0.244, 0.922, 0.54], 0.292, 0.188);
    span(denim, [s * 0.244, 0.933, 0.54], [s * 0.286, 0.219, footZ], 0.215, 0.141);
    pad(denim, [s * 0.286, 0.25, footZ], [0.226, 0.088, 0.219]);
    const shoe = [s * 0.305, 0.041, footZ - 0.096];
    pad(ivory, shoe, [0.24, 0.072, 0.466], [0, -s * 0.16, 0]);
    pad(frame, [shoe[0], 0.133, shoe[2]], [0.233, 0.175, 0.441], [0, -s * 0.16, 0]);
    pad(gold, [s * 0.286, 0.136, footZ + 0.115], [0.06, 0.116, 0.023]);

    const elbow = [s * 0.492, 1.345, 0.978];
    const handX = s < 0 ? -0.392 : 0.61;
    const wrist = [handX, 1.445, 0.552];
    span(blue, [s * 0.314, 1.567, 1.112], elbow, 0.224, 0.165);
    span(blue, elbow, wrist, 0.187, 0.137);
    pad(trim, wrist, [0.176, 0.161, 0.09], [0.2, -s * 0.18, 0]);
    oval(palm, [handX, 1.468, 0.444], [0.159, 0.099, 0.188], [0.13, 0, 0]);
    oval(palm, [handX - s * 0.073, 1.454, 0.41], [0.058, 0.051, 0.13], [0, s * 0.21, 0]);
    for (let j = 0; j < 4; j++) {
      oval(palm, [handX + s * (j - 1.5) * 0.034, 1.449, 0.346 + j * 0.005],
        [0.036, 0.054, 0.113], [-0.33, 0, 0]);
    }
  }
  pad(denim, [0, 0.916, 1.189], [0.608, 0.282, 0.467]);
  pad(blue, [0, 1.292, 1.146], [0.675, 0.728, 0.42], [-0.115, 0, 0]);
  oval(blue, [0, 1.536, 1.114], [0.831, 0.32, 0.439]);
  add(cylinder, skin, [0, 1.743, 1.068], [0.222, 0.284, 0.219]);
  // Draped hood with a raised folded edge behind the neck.
  oval(trim, [0, 1.558, 1.302], [0.613, 0.265, 0.253], [0.29, 0, 0]);
  oval("#3969e4", [0, 1.644, 1.251], [0.625, 0.194, 0.337], [-0.25, 0, 0]);
  oval(trim, [0, 1.712, 1.232], [0.479, 0.074, 0.207], [-0.25, 0, 0]);

  const hair = "#23191b";
  head.add(soft, palm, [0, 0.143, -0.029], [0.403, 0.414, 0.407]);
  head.add(ball, hair, [0, 0.205, 0], [0.482, 0.454, 0.474]);
  // Overlapping swept locks taper into the nape below the headphone band.
  for (let i = -2; i <= 2; i++) {
    const edge = i * i;
    head.add(ball, i % 2 ? "#342427" : "#3b2925",
      [i * 0.074, 0.323 - edge * 0.014, 0.047], [0.168, 0.244, 0.373], [-0.37, -0.16, -0.43]);
    head.add(ball, i % 2 ? "#2a1c1d" : hair,
      [i * 0.062, 0.151, 0.114 - 0.009 * edge], [0.162, 0.272, 0.239], [0.45, 0, -0.23]);
  }
  const arch = new THREE.TorusGeometry(0.26, 0.025, 8, 28, Math.PI);
  head.add(arch, ink, [0, 0.177, 0.025], [1, 1, 1.98]);
  head.add(arch, gold, [0, 0.185, 0.025], [1.047, 1.047, 1.64]);
  for (const s of [-1, 1]) {
    head.add(ball, skin, [s * 0.207, 0.12, -0.008], [0.078, 0.139, 0.084]);
    head.add(soft, ink, [s * 0.242, 0.143, 0], [0.081, 0.238, 0.205]);
    head.add(soft, gold, [s * 0.293, 0.151, 0], [0.083, 0.23, 0.191]);
    head.add(cylinder, honey, [s * 0.335, 0.148, 0], [0.119, 0.012, 0.119], [0, 0, Math.PI / 2]);
    head.add(cylinder, gold, [s * 0.341, 0.148, 0], [0.097, 0.012, 0.097], [0, 0, Math.PI / 2]);
  }
  const pivot = head.build();
  pivot.position.set(0, 1.81, 1.047);
  body.group.add(pivot);
  return body.build();
}
