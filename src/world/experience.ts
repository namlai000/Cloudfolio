import { adaptiveQuality, profiles } from "./quality";
import * as T from "three";
import { hardware } from "./hardware";
import { particles } from "./particles";

const clamp = T.MathUtils.clamp;
const smooth = T.MathUtils.smoothstep;
const shots = [
  // Camera azimuth, elevation, distance, focus height, focus depth.
  [0.62, 0.56, 13, 2, 0],
  [-0.54, 0.27, 15, 2.7, 0],
  [2.85, 0.66, 10, 1, -6],
  [2.0, 0.95, 11, 1, 0],
  [2.5, 0.48, 15, 2, 0],
  [3.12, 0.36, 10, 1, -6],
  [4.2, 0.78, 12, 1, 0],
  [5.6, 1.24, 12, 1, 0],
  [6.6, 0.44, 31, 1, 0],
  [7.6, 0.84, 18, 1, 0],
  [8.2, 0.56, 24, 1, 0],
  [9, 0.4, 27, 1, 0],
] as const;

export function start(
  canvas: HTMLCanvasElement,
  context: WebGL2RenderingContext,
  initial: number,
) {
  const renderer = new T.WebGLRenderer({ canvas, context, alpha: true });
  renderer.setClearColor(0x060c15, 1);
  const scene = new T.Scene();
  const camera = new T.PerspectiveCamera(40, 1, 0.1, 100);
  scene.add(camera);
  scene.fog = new T.FogExp2(0x060c15, 0.037);
  const markText = document.querySelector(".mark")!.textContent!;
  const machine = hardware(markText);
  scene.add(machine.root);
  const sparks = particles(
    document.querySelector("h1")!.textContent!,
    markText,
    canvas.dataset.route ? JSON.parse(canvas.dataset.route) : undefined,
  );
  camera.add(sparks.group);
  const key = new T.DirectionalLight(0xffebd1, 3);
  key.position.set(5, 9, 4);
  const rim = new T.DirectionalLight(0x72caff, 6);
  rim.position.set(-5, 4, -6);
  scene.add(key, rim, new T.HemisphereLight(0xb6d8ff, 0x48241e, 1.3));
  const abort = new AbortController();
  const { signal } = abort;
  // Map any project count onto the seven camera poses before the career section.
  const projects = Array.from(
    document.querySelectorAll<HTMLElement>("#work article"),
  );
  const elements = [
    document.getElementById("home")!,
    ...projects,
    ...["expertise", "skills", "about", "contact"].map((id) =>
      document.getElementById(id)!,
    ),
  ];
  const panel = document.querySelector<HTMLElement>(".sim")!;
  const status = panel.querySelector("output")!;
  const controls = panel.querySelectorAll<HTMLButtonElement>("div button");
  const [load, fail, cache] = controls;
  controls.forEach((button) => button.setAttribute("aria-pressed", "false"));
  status.textContent = "3 servers online · All routes healthy";
  const active = (button: HTMLButtonElement) =>
    button.getAttribute("aria-pressed") === "true";
  let lastAction = 0;
  const rollout = panel.querySelector<HTMLButtonElement>(".rollout")!;
  let release = -1;
  rollout.textContent = "Rolling release";
  rollout.disabled = false;
  rollout.onclick = () => {
    lastAction = performance.now();
    release = 0;
    rollout.disabled = true;
  };
  controls.forEach((button) =>
    button.addEventListener(
      "click",
      () => {
        button.setAttribute("aria-pressed", String(!active(button)));
        lastAction = performance.now();
        status.textContent =
          (active(load) ? 6 : 3) -
          (active(fail) ? 1 : 0) +
          " servers online · " +
          (active(fail) ? "Traffic rerouted" : "All routes healthy") +
          (active(cache) ? " · Cache hit" : "");
      },
      { signal },
    ),
  );

  let stops: number[] = [],
    target = 0,
    progress = 0,
    x = 0,
    y = 0,
    dx = 0,
    dy = 0,
    quality = initial;
  const adapt = adaptiveQuality(initial);
  let compact = false;
  let chapter = -1;
  function scroll() {
    let i = 0;
    while (i < stops.length - 2 && scrollY >= stops[i + 1]) i++;
    target =
      i +
      clamp((scrollY - stops[i]) / Math.max(1, stops[i + 1] - stops[i]), 0, 1);
  }
  function measure() {
    stops = elements.map((el, i) =>
      i === 0
        ? 0
        : el.getBoundingClientRect().top +
          scrollY -
          (compact
            ? canvas.clientHeight + panel.offsetHeight + 16
            : innerHeight * 0.18),
    );
    stops[stops.length - 1] =
      document.documentElement.scrollHeight - innerHeight;
    scroll();
  }
  function resize() {
    const width = canvas.clientWidth,
      height = canvas.clientHeight;
    if (!width || !height) return;
    compact = height < innerHeight * 0.75;
    chapter = -1;
    const profile = profiles[quality];
    canvas.dataset.quality = profile.name;
    machine.setDetail(quality);
    const ratio = Math.min(
      devicePixelRatio,
      profile.ratio,
      Math.sqrt(profile.pixels / (width * height)),
    );
    renderer.setDrawingBufferSize(width, height, ratio);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    camera.projectionMatrix.elements[8] = compact ? 0 : -0.46;
    camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
    sparks.uniforms.size.value = clamp(width / 500, 1.6, 4) * ratio;
    measure();
  }
  document.documentElement.classList.add("cinematic");
  resize();
  progress = target;
  const observer = new ResizeObserver(measure);
  observer.observe(document.body);
  observer.observe(panel);
  addEventListener("scroll", scroll, { passive: true, signal });
  addEventListener("resize", resize, { signal });
  addEventListener(
    "pointermove",
    (e) => {
      x = e.clientX / innerWidth - 0.5;
      y = e.clientY / innerHeight - 0.5;
    },
    { signal },
  );
  let frame = 0,
    previous = performance.now(),
    elapsed = 0;
  const focus = new T.Vector3();
  function animate(now: number) {
    const dt = clamp((now - previous) / 1000, 0, 0.45);
    previous = now;
    elapsed += dt;
    const ease = 1 - Math.exp(-dt * 7);
    progress += (target - progress) * ease;
    dx += (x - dx) * ease;
    dy += (y - dy) * ease;
    const pose =
      progress <= 1
        ? progress
        : progress <= projects.length + 1
          ? 1 + ((progress - 1) * 7) / projects.length
          : progress - projects.length + 7;
    const index = Math.min(shots.length - 2, Math.floor(pose));
    const f = pose - index;
    const lerp = (axis: 0 | 1 | 2 | 3 | 4) =>
      T.MathUtils.lerp(
        shots[index][axis],
        shots[index + 1][axis],
        smooth(f, 0, 1),
      );
    const zone = Math.round(progress);
    if (zone !== chapter) {
      chapter = zone;
      panel.hidden = !compact && (zone < 1 || zone > projects.length);
      panel.querySelector("strong")!.textContent =
        projects[zone - 1]?.dataset.simulation || "Traffic and availability";
    }
    const interacting =
      (now - lastAction < 3500 || release >= 0) &&
      lastAction > 0 &&
      !panel.hidden;
    if (release >= 0) {
      release += dt;
      const count = active(load) ? 6 : 3;
      if (release >= count) {
        release = -1;
        rollout.textContent = "Release complete · Replay";
        rollout.disabled = false;
      } else {
        rollout.textContent =
          "Updating server " + (Math.floor(release) + 1) + " of " + count;
      }
    }
    const intro =
      smooth(elapsed, 0.05, 0.75) *
      (1 - smooth(elapsed, 1.15, 2.15)) *
      (1 - smooth(progress, 0, 0.4));
    const earth = smooth(pose, 9, 9.95);
    const mark = smooth(pose, 10.1, 10.95);
    const scale = Math.min(1, camera.aspect * (compact ? 1 : 0.58));
    const orbit = lerp(0) + dx * 0.29 + Math.sin(elapsed * 0.34) * 0.048;
    const tilt = lerp(1) + dy * 0.18;
    const distance = (lerp(2) + intro * 9) / scale;
    focus.set(0, lerp(3), lerp(4));
    camera.position
      .set(
        Math.sin(orbit) * Math.cos(tilt),
        Math.sin(tilt),
        Math.cos(orbit) * Math.cos(tilt),
      )
      .multiplyScalar(distance)
      .add(focus);
    camera.lookAt(focus);
    machine.root.scale.setScalar(
      Math.max(0.001, (1 - earth) * (1 - intro * 0.86)),
    );
    machine.root.visible = earth < 0.995;
    const split =
      1.47 +
      1.08 * Math.max(0, 1 - Math.abs(progress - 1)) +
      0.6 * Math.max(0, 1 - Math.abs(pose - 9));
    machine.trays.forEach((tray, i) => {
      tray.position.y =
        0.99 +
        i * split +
        Math.sin(elapsed + i) * 0.044 +
        (2 - i) * 0.08 +
        (1 - smooth(elapsed, 1.2, 2.7)) * (i + 1) * 2;
    });
    machine.nodes.forEach((node, i) => {
      const disabled =
        (Math.floor(release) === i && release - i < 0.45) ||
        (active(fail) && i === 1) ||
        (i >= 3 && !active(load));
      node.scale.y += ((disabled ? 0.025 : 1) - node.scale.y) * ease;
    });
    machine.traffic(active(load), active(fail), active(cache));
    machine.time.value += dt * (active(load) ? 1.85 : 0.86);
    machine.cables.forEach((cable, i) => {
      cable.visible = !(active(fail) && i === 2);
      cable.scale.z += ((active(cache) ? 0.35 : 1) - cable.scale.z) * ease;
    });
    const aim = interacting ? 1 : 0;
    demo += (aim - demo) * ease;
    if (demo > 0.001) {
      camera.position.lerp(close, demo);
      camera.lookAt(focus.lerp(hub, demo));
    }
    const { group, uniforms, globeGroup, route, pulse } = sparks;
    group.position.set(0, 0, -4.6);
    group.scale.setScalar(scale);
    group.rotation.y =
      (1 - mark) * earth * (dx * 0.8 + 0.22 * Math.sin(elapsed * 0.55));
    uniforms.intro.value = intro;
    uniforms.earth.value = earth;
    uniforms.mark.value = mark;
    uniforms.clock.value = elapsed;
    globeGroup.scale.setScalar(Math.max(0.001, earth * (1 - mark)));
    globeGroup.visible = earth > 0.01 && mark < 0.99;
    route.getPoint((elapsed * 0.38) % 1, pulse.position);
    renderer.render(scene, camera);
    const next = adapt(dt);
    if (quality !== next) {
      quality = next;
      resize();
    }
    frame = requestAnimationFrame(animate);
  }
  const close = new T.Vector3(7, 7, -0.8),
    hub = new T.Vector3(0, 1, -5);
  let demo = 0;
  frame = requestAnimationFrame(animate);
  document.addEventListener(
    "visibilitychange",
    () => {
      cancelAnimationFrame(frame);
      if (!document.hidden) {
        previous = performance.now();
        frame = requestAnimationFrame(animate);
      }
    },
    { signal },
  );
  return () => {
    panel.hidden = true;
    rollout.onclick = null;
    abort.abort();
    observer.disconnect();
    cancelAnimationFrame(frame);
    scene.traverse((obj) => {
      if (
        obj instanceof T.Mesh ||
        obj instanceof T.Points ||
        obj instanceof T.Sprite
      ) {
        obj.geometry.dispose();
        obj.material.map?.dispose();
        obj.material.dispose();
      }
    });
    renderer.dispose();
    document.documentElement.classList.remove("cinematic");
  };
}
