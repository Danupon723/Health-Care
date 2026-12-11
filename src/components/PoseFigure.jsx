import { EXERCISES } from "@/data/exercises";

const DARK = "#047857";
const LIGHT = "#8cc9a9";
const HL = "#EA580C";

function Line({ pts, color, width = 9 }) {
  return (
    <polyline
      points={pts.map((p) => p.join(",")).join(" ")}
      fill="none"
      stroke={color}
      strokeWidth={width}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  );
}

function Frame({ f, hl, className }) {
  const has = (k) => hl.includes(k);
  const limb = (from, mid, end, group, far) => {
    const base = far ? LIGHT : DARK;
    if (group === "legs" && has("calves") && !has("legs")) {
      return (
        <>
          <Line pts={[from, mid]} color={base} />
          <Line pts={[mid, end]} color={HL} width={far ? 9 : 11} />
        </>
      );
    }
    return <Line pts={[from, mid, end]} color={has(group) ? HL : base} width={has(group) && !far ? 11 : 9} />;
  };
  return (
    <g className={className}>
      {limb(f.s, f.e2, f.w2, "arms", true)}
      {limb(f.p, f.k2, f.f2, "legs", true)}
      <Line pts={[f.s, f.p]} color={has("torso") ? HL : DARK} width={12} />
      {has("glutes") && <circle cx={f.p[0]} cy={f.p[1]} r="8" fill={HL} />}
      <circle cx={f.h[0]} cy={f.h[1]} r="11" fill={DARK} />
      {limb(f.p, f.k1, f.f1, "legs", false)}
      {limb(f.s, f.e1, f.w1, "arms", false)}
    </g>
  );
}

/** ภาพท่าแบบเส้น 2 จังหวะ สลับไปมา (still = ภาพนิ่ง) */
export function PoseFigure({ id, still = false, className = "" }) {
  const ex = EXERCISES[id];
  if (!ex) return null;
  return (
    <svg role="img" aria-label={`ภาพท่า${ex.name}`} viewBox="0 0 200 170" className={`block h-auto w-full ${still ? "pose-still" : ""} ${className}`}>
      <rect width="200" height="170" fill="#eef7f1" />
      <rect x="15" y="160" width="170" height="6" rx="3" fill="#cfe3d6" />
      <Frame f={ex.a} hl={ex.hl} className="pose-a" />
      <Frame f={ex.b} hl={ex.hl} className="pose-b" />
    </svg>
  );
}
