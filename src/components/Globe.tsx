/** @jsxRuntime automatic */
import type { Profile } from "../schema";
export default function Globe({
  route,
}: {
  route: NonNullable<Profile["route"]>;
}) {
  const [a, b] = route;
  const center =
    a.longitude + (((b.longitude - a.longitude + 540) % 360) - 180) / 2;
  function project(longitude: number, latitude: number) {
    const rad = Math.PI / 180;
    const x = Math.cos(latitude * rad) * Math.sin((longitude - center) * rad);
    return [160 + 102 * x, 108 - 102 * Math.sin(latitude * rad)] as const;
  }

  const ticks = Array.from({ length: 61 }, (_, i) => i * 3 - 90);
  const start = project(a.longitude, a.latitude),
    end = project(b.longitude, b.latitude);
  return (
    <svg className="globe" viewBox="0 0 320 218" aria-hidden="true">
      <circle cx="160" cy="108" r="102" />
      {ticks
        .filter((t) => t % 15 === 0)
        .map((t) => (
          <g key={t}>
            <polyline
              points={ticks.map((lat) => project(t + center, lat)).join(" ")}
            />
            <polyline
              points={[project(center - 90, t), project(center + 90, t)].join(
                " ",
              )}
            />
          </g>
        ))}
      <path className="flight" pathLength="1" d={`M${start} Q235 42 ${end}`} />
      <g fill="var(--accent)" stroke="none">
        <circle transform={`translate(${start})`} r="4" />
        <circle transform={`translate(${end})`} r="4" />
        <text x="14" y="77">
          {a.label}
        </text>
        <text x="221" y="159">
          {b.label}
        </text>
      </g>
    </svg>
  );
}
