/** @jsxRuntime automatic */
export default function Simulation() {
  return (
    <aside className="sim" aria-label="Illustrative cloud simulation" hidden>
      <small>Cloud simulation</small>
      <strong>Parallel processing</strong>
      <div>
        <button type="button" aria-pressed="false">
          High traffic
        </button>
        <button type="button" aria-pressed="false">
          Server failure
        </button>
        <button type="button" aria-pressed="false">
          Cache
        </button>
      </div>
      <button type="button" className="rollout">
        Rolling release
      </button>
      <output>3 servers online · All routes healthy</output>
    </aside>
  );
}
