import * as T from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

const V = T.Vector3;
const steel = 0x425366;
const ink = 0x101923;
const copper = 0xff6923;
const ice = 0x6adfff;

// Batch machined details by finish, retaining independent transforms for each moving tray.
function machining(parent: T.Group) {
  const unit = new T.BoxGeometry();
  const batches = [new T.MeshLambertMaterial(), new T.MeshBasicMaterial()].map(
    (material) => ({
      material,
      parts: [] as { matrix: T.Matrix4; color: number }[],
    }),
  );
  return {
    box(
      x: number,
      y: number,
      z: number,
      w: number,
      h: number,
      d: number,
      color: number,
      light = false,
    ) {
      batches[Number(light)].parts.push({
        matrix: new T.Matrix4().makeScale(w, h, d).setPosition(x, y, z),
        color,
      });
    },
    finish() {
      for (const { parts, material } of batches) {
        const mesh = new T.InstancedMesh(unit, material, parts.length);
        parts.forEach(({ matrix, color }, i) => {
          mesh.setMatrixAt(i, matrix);
          mesh.setColorAt(i, new T.Color(color));
        });
        parent.add(mesh);
      }
    },
  };
}

export function hardware(mark: string) {
  const root = new T.Group();
  const { box, finish } = machining(root);
  box(0, -0.23, 0, 58, 0.36, 58, 0x091321);
  for (let i = -24; i <= 24; i++) {
    box(i, 0, 0, 0.008, 0.01, 48, 0x29435b, true);
    box(0, 0, i, 48, 0.01, 0.008, 0x29435b, true);
  }
  // The peripheral board becomes a skyline as the camera pulls away.
  const skyline = [0, 1, 2].map(() => {
    const group = new T.Group();
    root.add(group);
    return { group, ...machining(group) };
  });
  for (let i = 0; i < 490; i++) {
    const { box } = skyline[i < 100 ? 0 : i < 260 ? 1 : 2];
    const x = Math.floor(Math.random() * 40) - 20;
    const z = Math.floor(Math.random() * 40) - 20;
    const radius = Math.hypot(x, z);
    if (radius < 5 || Math.abs(x) < 2 || Math.abs(z) < 2) continue;
    const h = 0.1 + Math.random() ** 3 * Math.min(6, (radius - 5) * 0.51);
    box(x, h / 2, z, 0.77, h, 0.77, Math.random() < 0.45 ? ink : 0x1b2b40);
    box(x, h + 0.03, z, 0.65, 0.06, 0.65, steel);
    if (i % 3 === 0)
      box(x, h + 0.07, z, 0.45, 0.018, 0.04, i % 2 ? ice : copper, true);
    for (let j = 1; j < h * 2; j++)
      box(x, j / 2, z + 0.39, 0.42, 0.033, 0.02, 0x375b79, true);
  }
  skyline.forEach((batch) => batch.finish());
  function setDetail(level: number) {
    skyline.forEach(({ group }, i) => {
      group.visible = i <= level;
    });
    cables.forEach((bundle) =>
      bundle.children.forEach((line, i) => {
        line.visible = Math.abs(i - 3) <= level + 1;
      }),
    );
  }
  box(0, 0.14, 0, 5.6, 0.28, 5.6, ink);
  box(0, 0.3, 0, 5.35, 0.05, 5.35, copper, true);
  box(0, 0.4, 0, 5.2, 0.16, 5.2, steel);
  for (let i = -18; i <= 18; i++) {
    const x = i * 0.124;
    box(x, 0.02, 0, 0.025, 0.02, 38, i % 5 ? steel : copper, true);
    box(0, 0.02, x, 38, 0.02, 0.025, i % 5 ? steel : copper, true);
    for (const sign of [-1, 1]) {
      box(x, 0.53, sign * 2.49, 0.065, 0.09, 0.29, 0xc28a54);
      box(sign * 2.49, 0.53, x, 0.29, 0.09, 0.065, 0xc28a54);
    }
  }
  finish();

  const glow = document.createElement("canvas");
  glow.width = glow.height = 128;
  const brush = glow.getContext("2d")!;
  const gradient = brush.createRadialGradient(64, 64, 0, 64, 64, 64);
  gradient.addColorStop(0, "#fff6dd");
  gradient.addColorStop(0.17, "#ff7a27a0");
  gradient.addColorStop(1, "#ff490000");
  brush.fillStyle = gradient;
  brush.fillRect(0, 0, 128, 128);
  const halo = new T.SpriteMaterial({
    map: new T.CanvasTexture(glow),
    blending: T.AdditiveBlending,
    depthWrite: false,
  });
  const trays = Array.from({ length: 3 }, (_, level) => {
    const tray = new T.Group();
    root.add(tray);
    const { box, finish } = machining(tray);
    const chassis = new T.Mesh(
      new RoundedBoxGeometry(4.65, 0.76, 4.4, 3, 0.11),
      new T.MeshStandardMaterial({
        color: 0x687c92,
        roughness: 0.29,
        metalness: 0.58,
      }),
    );
    tray.add(chassis);
    box(0, 0.389, 0, 4.35, 0.03, 4.12, ink);
    box(0, -0.41, 0, 4.37, 0.065, 4.12, copper, true);
    box(0, -0.475, 0, 4.28, 0.07, 4.05, ink);
    box(0, 0, 2.2, 4.35, 0.55, 0.04, ink);
    for (let i = 0; i < 32; i++) {
      box(-2 + i * 0.079, 0, 2.24, 0.029, 0.41, 0.06, steel);
      box(2.327, 0, -1.84 + i * 0.118, 0.045, 0.48, 0.06, ink);
    }
    for (let i = 0; i < 4; i++) {
      box(0.78 + i * 0.34, 0, 2.24, 0.289, 0.32, 0.08, steel);
      box(0.78 + i * 0.34, 0, 2.29, 0.21, 0.225, 0.03, 0x070b10);
      box(
        0.78 + i * 0.34,
        0.09,
        2.31,
        0.14,
        0.026,
        0.03,
        i === level ? copper : ice,
        true,
      );
    }
    // Processor and etched signal traces on each board.
    for (let i = -9; i <= 9; i++) {
      const tint = i % 4 === 0 ? copper : 0x52758c;
      box(i * 0.116, 0.418, 0, 0.019, 0.01, 3.89, tint, true);
      box(0, 0.418, i * 0.116, 4.05, 0.01, 0.019, tint, true);
    }
    box(0, 0.46, 0, 2.54, 0.12, 2.54, steel);
    box(0, 0.54, 0, 2.33, 0.08, 2.33, copper, true);
    box(0, 0.61, 0, 2.26, 0.09, 2.26, 0x182837);
    for (const x of [-1.75, 1.75])
      for (const z of [-1.59, 1.59]) {
        box(x, 0.47, z, 0.6, 0.12, 0.54, steel);
        for (let i = -3; i <= 3; i++)
          box(x + i * 0.073, 0.56, z, 0.042, 0.14, 0.5, ink);
      }
    finish();
    const accent = new T.PointLight(0xff631f, 3, 4);
    accent.position.set(0, -0.6, 1.6);
    tray.add(accent);
    const led = new T.Sprite(halo);
    led.position.set(0.78 + level * 0.34, 0.09, 2.34);
    led.scale.set(0.72, 0.27, 1);
    tray.add(led);
    return tray;
  });
  const label = document.createElement("canvas");
  label.width = label.height = 256;
  const ctx = label.getContext("2d")!;
  ctx.font = "bold 176px Arial";
  ctx.fillStyle = "#ffad65";
  ctx.textAlign = "center";
  ctx.fillText(mark, 128, 187, 238);
  const texture = new T.CanvasTexture(label);
  texture.colorSpace = T.SRGBColorSpace;
  const badge = new T.Mesh(
    new T.PlaneGeometry(2, 2),
    new T.MeshBasicMaterial({ map: texture, transparent: true }),
  );
  badge.rotation.x = -Math.PI / 2;
  badge.position.y = 0.662;
  trays[2].add(badge);

  const nodes = Array.from({ length: 6 }, (_, i) => {
    const node = new T.Group();
    const { box, finish } = machining(node);
    box(0, 1, 0, 1.18, 2, 1.14, steel);
    for (let j = 0; j < 8; j++) {
      box(0, 0.16 + j * 0.24, 0, 1.21, 0.195, 1.19, ink);
      box(-0.26, 0.16 + j * 0.24, 0.603, 0.48, 0.028, 0.02, ice, true);
      box(0.41, 0.16 + j * 0.24, 0.603, 0.08, 0.056, 0.02, copper, true);
    }
    box(0, 2, 0, 1.15, 0.04, 1.12, ice, true);
    finish();
    node.position.set(((i % 3) - 1) * 1.8, 0, -5.3 - Math.floor(i / 3) * 1.94);
    root.add(node);
    return node;
  });

  // Curved fibre bundles with a shared GPU clock for pulses.
  const time = { value: 0 };
  const cables: T.Group[] = [];
  for (let side = 0; side < 4; side++) {
    const group = new T.Group();
    group.rotation.y = (side * Math.PI) / 2;
    root.add(group);
    cables.push(group);
    for (let i = -3; i <= 3; i++) {
      const x = i * 0.21;
      const curve = new T.CatmullRomCurve3([
        new V(x, 0.46, 2.6),
        new V(x, 0.45, 3.25),
        new V(x * 2, 0.14, 4.25),
        new V(x * 2, 0.12, 6),
        new V(x * 2 + 2, 0.13, 8),
        new V(x * 2 + 2, 0.13, 17),
      ]);
      const mat = new T.ShaderMaterial({
        uniforms: {
          time,
          phase: { value: i * 0.134 },
          tint: { value: new T.Color(side % 2 ? ice : copper) },
        },
        vertexShader: `varying vec2 v; void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
        fragmentShader: `varying vec2 v; uniform float time,phase; uniform vec3 tint;
          void main(){float p=fract(v.x*3.+time+phase);
          float f=exp(-15.*p);gl_FragColor=vec4(tint*(.32+f)+f*.8,1.);}`,
      });
      group.add(new T.Mesh(new T.TubeGeometry(curve, 40, 0.04, 5, false), mat));
    }
  }
  const cacheNode = new T.Mesh(
    new T.BoxGeometry(2.55, 0.18, 0.4),
    new T.MeshBasicMaterial({ color: copper }),
  );
  cacheNode.position.set(0, 2, -3.65);
  root.add(cacheNode);

  // Each packet follows a quadratic arc to a healthy instance or the cache.
  const packets = new T.InstancedMesh(
    new T.SphereGeometry(1, 6, 4),
    new T.MeshBasicMaterial({ color: 0xffb35c }),
    60,
  );
  root.add(packets);
  const matrix = new T.Matrix4();
  function traffic(high: boolean, failed: boolean, cached: boolean) {
    cacheNode.visible = cached;
    const count = high ? 6 : 3;
    packets.count = high ? 60 : 30;
    for (let i = 0; i < packets.count; i++) {
      const index = i % count;
      const destination =
        nodes[failed && index === 1 ? (i % 2 === 0 ? 0 : 2) : index].position;
      const t = (time.value * 0.6 + i * 0.173) % 1;
      const x = destination.x * t;
      const y = 1 + t + Math.sin(t * Math.PI) * (cached ? 0.6 : 2);
      const z = -2.25 + (cached ? -1.4 : destination.z + 2.25) * t;
      matrix.makeScale(0.047, 0.047, 0.047).setPosition(x, y, z);
      packets.setMatrixAt(i, matrix);
    }
    packets.instanceMatrix.needsUpdate = true;
  }
  packets.frustumCulled = false;
  return { root, trays, nodes, cables, time, traffic, setDetail };
}
