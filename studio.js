'use strict';

const params = new URLSearchParams(location.search);
const studio = (() => {
  if (params.has('classic') || typeof THREE === 'undefined') return null;
  const T = THREE;
  const canvas = document.createElement('canvas');
  const context = canvas.getContext('webgl2', { antialias: true, alpha: false });
  if (!context) return null;
  const renderer = new T.WebGLRenderer({ canvas, context, antialias: true });
  const scene = new T.Scene();
  const lens = new T.PerspectiveCamera(40, 16 / 9, 0.5, 6000);
  const flat = new T.OrthographicCamera(-320, 320, 180, -180, 0.1, 2600);
  const sun = new T.DirectionalLight(0xffedcf, 2.05);
  const rim = new T.DirectionalLight(0xff9daa, 1.4);
  const ambient = new T.HemisphereLight(0xf6f5ff, 0x9480c6, 1.76);
  scene.add(sun, sun.target, ambient, rim);
  rim.position.set(3, 1, -5);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFShadowMap;
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  sun.shadow.bias = -0.00035;
  const shadowCamera = sun.shadow.camera;
  const material = new T.MeshLambertMaterial();
  const luminous = new T.MeshBasicMaterial();
  const stamp = document.createElement('canvas');
  stamp.width = stamp.height = 64;
  const brush = stamp.getContext('2d');
  const gradient = brush.createRadialGradient(32, 32, 0, 32, 32, 32);
  gradient.addColorStop(0, '#ffffffaf');
  gradient.addColorStop(0.58, '#ffffff58');
  gradient.addColorStop(1, '#ffffff00');
  brush.fillStyle = gradient;
  brush.fillRect(0, 0, 64, 64);
  const shade = new T.MeshBasicMaterial({
    map: new T.CanvasTexture(stamp),
    transparent: true,
    depthWrite: false,
  });
  const batches = [];
  function batch(geometry, capacity, mat = material) {
    const mesh = new T.InstancedMesh(geometry, mat, capacity);
    mesh.count = 0;
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
    mesh.frustumCulled = false;
    mesh.castShadow = mesh.receiveShadow = mat === material;
    scene.add(mesh);
    batches.push(mesh);
    return mesh;
  }
  const cube = new T.BoxGeometry();
  const block = batch(cube, 6500),
    soft = batch(new T.RoundedBoxGeometry(1, 1, 1, 1, 0.17), 1800);
  const sphere = batch(new T.SphereGeometry(0.5, 14, 10), 2200),
    rock = batch(new T.IcosahedronGeometry(0.5, 0), 800);
  const drum = batch(new T.CylinderGeometry(0.5, 0.5, 1, 14), 1200),
    cone = batch(new T.CylinderGeometry(0.1, 0.5, 1, 10), 500);
  const ring = batch(new T.TorusGeometry(0.44, 0.06, 7, 28), 140);
  const lit = batch(cube, 3500, luminous),
    halo = batch(new T.SphereGeometry(0.5, 32, 18), 40, luminous);
  const blob = batch(new T.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), 400, shade);
  const transform = new T.Object3D(),
    point = new T.Vector3();
  const stack = Array.from({ length: 18 }, () => new T.Matrix4());
  let depth = 0,
    camera = lens;
  const colors = new Map();
  function color(c) {
    if (!colors.has(c)) colors.set(c, new T.Color(c));
    return colors.get(c);
  }
  function matrix(x, y, z, w, h, d, rx = 0, ry = 0, rz = 0) {
    transform.position.set(x, y, z);
    transform.scale.set(w, h, d);
    transform.rotation.set(rx, ry, rz, 'YXZ');
    transform.updateMatrix();
    return stack[depth + 1].multiplyMatrices(stack[depth], transform.matrix);
  }
  function group(x, y, z, rx, ry, rz, draw, scale = 1) {
    matrix(x, y, z, scale, scale, scale, rx, ry, rz);
    depth++;
    draw();
    depth--;
  }
  function shape(mesh, x, y, z, w, h, d, c, rx, ry, rz) {
    if (mesh.count === mesh.instanceMatrix.count) throw new Error('3D instance capacity exceeded');
    mesh.setMatrixAt(mesh.count, matrix(x, y, z, w, h, d, rx, ry, rz));
    mesh.setColorAt(mesh.count++, color(c));
  }
  const make = (mesh) => (x, y, z, w, h, d, c, rx, ry, rz) => shape(mesh, x, y, z, w, h, d, c, rx, ry, rz);
  const box = make(block),
    round = make(soft),
    ball = make(sphere),
    gem = make(rock),
    tube = make(drum),
    taper = make(cone),
    glow = make(lit),
    orb = make(halo),
    loop = make(ring);
  function shadow(x, z, w, d, y = 0.22) {
    shape(blob, x, y, z, w, 1, d, 0x160f32);
  }
  const sky = document.createElement('canvas');
  sky.width = 8;
  sky.height = 256;
  const backdrop = new T.CanvasTexture(sky);
  backdrop.colorSpace = T.SRGBColorSpace;
  let palette = '';
  function begin(eye, aim, fov, range, background = ['#394481', '#fa89a1', '#ffbd92'], aspect = 16 / 9) {
    for (const b of batches) b.count = 0;
    const key = background.join();
    if (key !== palette) {
      const ctx = sky.getContext('2d');
      const ramp = ctx.createLinearGradient(0, 0, 0, 256);
      background.forEach((c, i) => ramp.addColorStop(i / (background.length - 1), c));
      ctx.fillStyle = ramp;
      ctx.fillRect(0, 0, 8, 256);
      backdrop.needsUpdate = true;
      palette = key;
    }
    scene.background = backdrop;
    camera = fov ? lens : flat;
    lens.aspect = aspect;
    lens.fov = fov || 40;
    camera.position.set(...eye);
    camera.lookAt(...aim);
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
    sun.target.position.set(...aim);
    sun.position.set(aim[0] - range * 0.6, aim[1] + range * 1.45, aim[2] + range * 0.55);
    Object.assign(shadowCamera, {
      left: -range,
      right: range,
      top: range,
      bottom: -range,
      near: 1,
      far: range * 3.5,
    });
    sun.shadow.normalBias = range * 0.0015;
    shadowCamera.updateProjectionMatrix();
    scene.fog = null;
    const width = aspect === 16 / 9 ? 1280 : Math.round(Math.min(1600, 900 * aspect));
    const height = Math.round(width / aspect);
    if (canvas.width !== width || canvas.height !== height) renderer.setSize(width, height, false);
  }
  function fog(c, start, end) {
    scene.fog = new T.Fog(c, start, end);
  }
  function project(x, y, z) {
    point.set(x, y, z).project(camera);
    return [(point.x + 1) * 320, (1 - point.y) * 180];
  }
  function paint(ctx = g) {
    for (const b of batches) {
      b.visible = b.count > 0;
      if (!b.visible) continue;
      b.instanceMatrix.needsUpdate = true;
      b.instanceColor.needsUpdate = true;
    }
    renderer.render(scene, camera);
    if (ctx) ctx.drawImage(canvas, 0, 0, 640, 360);
  }
  canvas.id = 'diorama';
  canvas.setAttribute('aria-hidden', 'true');
  $('sky').append(canvas);
  return { begin, paint, project, fog, group, box, round, ball, gem, tube, taper, glow, orb, loop, shadow };
})();
document.body.classList.add(studio ? 'dimensional' : 'classic');
