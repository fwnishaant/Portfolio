const NODES: [number, number, number][] = [
  [12, 18, 3], [28, 10, 2], [44, 22, 4], [63, 14, 2.5], [82, 24, 3], [90, 46, 2],
  [72, 40, 5], [52, 48, 2.5], [30, 42, 3], [16, 64, 2], [40, 74, 3.5], [66, 70, 2.5],
  [86, 82, 3], [22, 88, 2],
];
const EDGES: [number, number][] = [
  [0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 8], [8, 0], [2, 6],
  [8, 9], [9, 10], [10, 11], [11, 6], [11, 12], [10, 13], [7, 10],
];

/** Static constellation shown when WebGL is unavailable or the GPU context is lost. */
export function Fallback() {
  return (
    <svg
      data-testid="scene-fallback"
      viewBox="0 0 100 100"
      preserveAspectRatio="xMidYMid slice"
      className="h-full w-full"
    >
      <defs>
        <radialGradient id="fb-bg" cx="70%" cy="30%" r="80%">
          <stop offset="0%" stopColor="#0B1124" />
          <stop offset="100%" stopColor="#05070F" />
        </radialGradient>
      </defs>
      <rect width="100" height="100" fill="url(#fb-bg)" />
      <g stroke="#22D3EE" strokeOpacity="0.18" strokeWidth="0.15">
        {EDGES.map(([a, b]) => (
          <line key={`${a}-${b}`} x1={NODES[a][0]} y1={NODES[a][1]} x2={NODES[b][0]} y2={NODES[b][1]} />
        ))}
      </g>
      {NODES.map(([x, y, r], i) => (
        <circle key={i} cx={x} cy={y} r={r / 6} fill={i % 3 === 0 ? "#8B5CF6" : "#22D3EE"} fillOpacity="0.45" />
      ))}
    </svg>
  );
}
