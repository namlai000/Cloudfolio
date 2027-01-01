import { initialQuality } from "./world/quality";
import "./styles/design-tokens.css";
import "./styles/styles.css";
import "./styles/motion.css";
import { enableMotion } from "./motion";

enableMotion();

const motion = matchMedia("(prefers-reduced-motion: no-preference)");
const canvas = document.querySelector<HTMLCanvasElement>(".world")!;
let stop: (() => void) | undefined;

function teardown() {
  stop?.();
  stop = undefined;
  document.documentElement.classList.remove("cinematic");
}

async function refresh() {
  if (!motion.matches) return teardown();
  try {
    const level = initialQuality();
    const gl = canvas.getContext("webgl2", {
      antialias: level === 2 && devicePixelRatio < 1.5,
      alpha: true,
    });
    if (!gl || gl.isContextLost()) return;
    const { start } = await import("./world/experience");
    if (!motion.matches || gl.isContextLost() || stop) return;
    stop = start(canvas, gl, level);
  } catch {
    teardown();
  }
}
canvas.addEventListener("webglcontextlost", (event) => {
  event.preventDefault();
  teardown();
});
canvas.addEventListener("webglcontextrestored", refresh);
motion.addEventListener("change", refresh);
void refresh();
