import { BMI_LEVELS, gaugeAngle } from "@/lib/bmi";

const CX = 150;
const CY = 150;
const R = 118;
const point = (deg, r = R) => {
  const rad = (deg * Math.PI) / 180;
  return [CX + r * Math.cos(rad), CY - r * Math.sin(rad)];
};
const fmt = (n) => n.toFixed(1);

export function BmiGauge({ bmi }) {
  const bounds = [15, 18.5, 23, 25, 30, 35];
  const needle = bmi ? point(gaugeAngle(bmi), 96) : null;

  return (
    <svg role="img" aria-label={bmi ? `หน้าปัด BMI ชี้ที่ ${bmi}` : "หน้าปัด BMI"} viewBox="0 -14 300 180" className="block h-auto w-full max-w-[300px]">
      {BMI_LEVELS.map((level, i) => {
        const [x1, y1] = point(gaugeAngle(bounds[i]));
        const [x2, y2] = point(gaugeAngle(bounds[i + 1]));
        return (
          <path
            key={level.key}
            d={`M ${fmt(x1)} ${fmt(y1)} A ${R} ${R} 0 0 1 ${fmt(x2)} ${fmt(y2)}`}
            fill="none"
            stroke={level.color}
            strokeWidth="26"
          />
        );
      })}
      {bounds.slice(1, -1).map((b) => {
        const [x, y] = point(gaugeAngle(b), R + 22);
        return (
          <text key={b} x={fmt(x)} y={fmt(y)} textAnchor="middle" fontSize="12" fill="#475569">
            {b}
          </text>
        );
      })}
      {needle && (
        <line x1={CX} y1={CY} x2={fmt(needle[0])} y2={fmt(needle[1])} stroke="#0F172A" strokeWidth="5" strokeLinecap="round" />
      )}
      <circle cx={CX} cy={CY} r="10" fill="#0F172A" />
    </svg>
  );
}
