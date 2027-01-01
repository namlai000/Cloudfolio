/** @jsxRuntime automatic */
const layers = [
  ["Gateway", "Routes incoming requests to the application."],
  ["Compute", "Runs application code and background jobs."],
  ["Storage", "Keeps files and records available between requests."],
];

function Board({ lid }: { lid: boolean }) {
  return (
    <svg viewBox="0 0 240 240" className="board">
      {[0, 90, 180, 270].map((angle) => (
        <g key={angle} transform={`rotate(${angle} 120 120)`}>
          <circle cx="12" cy="12" r="4" fill="#121920" stroke="#9caeba" />
          <path d="M10 12h4" stroke="#687b88" />
          <path d="M24 12H90M150 12H216M18 22H68L84 38H105M18 29H64L81 46H94M222 22H173L157 38H132V56M110 20V49L120 59V70M148 60V51H164L184 31H215" />
          {[36, 44, 52, 60, 68, 76, 84].map((x) => (
            <path key={x} d={`M${x} 60v11l12 12v11`} />
          ))}
          <path d="M108 33H82L63 14" className="trace" />
          <circle cx="108" cy="33" r="2" fill="var(--accent)" />
        </g>
      ))}
      {lid && (
        <>
          <rect
            x="61"
            y="61"
            width="118"
            height="118"
            rx="17"
            fill="#17212a"
            stroke="#94a7b5"
          />
          <rect
            x="67"
            y="67"
            width="106"
            height="106"
            rx="12"
            stroke="#52626f"
          />
          <path
            d="M101 142a16 16 0 0 1-3-32 23 23 0 0 1 45 3 15 15 0 0 1-2 29Z"
            fill="none"
            stroke="var(--accent)"
            strokeWidth="6"
          />
        </>
      )}
    </svg>
  );
}

export default function Infrastructure() {
  return (
    <figure className="infrastructure">
      <div className="scene" aria-hidden="true">
        <svg className="routes" viewBox="0 0 500 420">
          <defs>
            <pattern
              id="lattice"
              width="64"
              height="36"
              patternUnits="userSpaceOnUse"
            >
              <path
                d="M0 18L32 0L64 18L32 36Z"
                stroke="#384652"
                fill="none"
                strokeWidth=".7"
              />
            </pattern>
          </defs>
          <rect width="500" height="420" fill="url(#lattice)" />
          <path
            id="bus"
            d="M18 117L108 168V228L217 290M479 109L403 152V212L319 259M37 321L101 285H168L257 235M480 330L414 293H370L275 240"
          />
          <use href="#bus" className="packets" />
          {[
            [18, 117],
            [479, 109],
            [37, 321],
            [480, 330],
          ].map(([x, y]) => (
            <circle key={x} cx={x} cy={y} r="4" />
          ))}
        </svg>
        <div className="stack">
          {layers.map(([name], i) => (
            <div className="server" key={name}>
              <Board lid={i === 0} />
              <div className="face">
                <i />
                {name}
                <b />
              </div>
              <div className="side">
                <i />
                <i />
                <i />
              </div>
            </div>
          ))}
        </div>
      </div>
      <figcaption>
        <div
          className="layer-controls"
          role="group"
          aria-label="Inspect a cloud layer"
        >
          {layers.map(([name, description], i) => (
            <button
              key={name}
              type="button"
              data-description={description}
              aria-pressed={i === 0}
            >
              {name}
            </button>
          ))}
        </div>
        <span aria-live="polite">
          Cloud architecture · Gateway, compute and storage
        </span>
      </figcaption>
    </figure>
  );
}
