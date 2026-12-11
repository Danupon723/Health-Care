/* eslint-disable @next/next/no-img-element -- รูปจากแอดมินอาจเป็น URL ภายนอก (Firebase Storage) */
const TINTS = {
  breakfast: "#fef3c7",
  lunch: "#d1fae5",
  dinner: "#ffedd5",
  snack: "#fce7f3",
};
const DOTS = {
  breakfast: "#fcd34d",
  lunch: "#6ee7b7",
  dinner: "#fdba74",
  snack: "#f9a8d4",
};

/** เดาประเภทจานจากชื่อ เพื่อวาดภาพแทนให้ไม่ซ้ำกัน */
function kindOf(name = "") {
  if (/แซนด์วิช|ขนมปัง/.test(name)) return "bread";
  if (/ต้ม|แกง|โจ๊ก|ข้าวต้ม|ตุ๋น/.test(name)) return "soup";
  if (/สลัดผลไม้|กล้วย|ฝรั่ง|มัน|โยเกิร์ต|โอ๊ต|อัลมอนด์/.test(name))
    return "fruit";
  if (/สลัด|ยำ/.test(name)) return "salad";
  if (/ปลา|แซลมอน/.test(name)) return "fish";
  return "plate";
}

function Food({ kind }) {
  switch (kind) {
    case "soup":
      return (
        <g>
          <path d="M95 140 Q200 290 305 140 Z" fill="#ffffff" />
          <ellipse cx="200" cy="140" rx="105" ry="22" fill="#fde68a" />
          <ellipse
            cx="200"
            cy="140"
            rx="105"
            ry="22"
            fill="none"
            stroke="#ffffff"
            strokeWidth="6"
          />
          <circle cx="165" cy="136" r="10" fill="#86efac" />
          <circle cx="232" cy="142" r="12" fill="#fdba74" />
          <rect x="190" y="128" width="22" height="12" rx="4" fill="#f8fafc" />
          <path
            d="M170 95 q-10 -16 0 -32 M200 90 q-10 -16 0 -32 M230 95 q-10 -16 0 -32"
            stroke="#ffffff"
            strokeWidth="6"
            fill="none"
            strokeLinecap="round"
            opacity=".8"
          />
        </g>
      );
    case "fruit":
      return (
        <g>
          <ellipse cx="200" cy="200" rx="120" ry="30" fill="#ffffff" />
          <circle cx="160" cy="170" r="34" fill="#fb7185" />
          <circle cx="225" cy="165" r="30" fill="#a3e635" />
          <path d="M245 195 q40 -70 70 -20 q-30 30 -70 20Z" fill="#facc15" />
          <circle cx="190" cy="140" r="14" fill="#c084fc" />
          <path
            d="M160 138 q6 -14 18 -14"
            stroke="#166534"
            strokeWidth="5"
            fill="none"
            strokeLinecap="round"
          />
        </g>
      );
    case "salad":
      return (
        <g>
          <path d="M85 150 Q200 280 315 150 Z" fill="#ffffff" />
          <ellipse cx="160" cy="146" rx="40" ry="20" fill="#4ade80" />
          <ellipse cx="225" cy="140" rx="45" ry="22" fill="#86efac" />
          <circle cx="195" cy="128" r="12" fill="#ef4444" />
          <circle cx="250" cy="130" r="9" fill="#fb923c" />
          <rect
            x="150"
            y="122"
            width="34"
            height="12"
            rx="6"
            fill="#fef3c7"
            transform="rotate(-12 167 128)"
          />
        </g>
      );
    case "bread":
      return (
        <g>
          <ellipse cx="200" cy="215" rx="125" ry="22" fill="#ffffff" />
          <path d="M120 200 L200 105 L280 200 Z" fill="#d6a46b" />
          <path d="M132 192 L200 112 L268 192 Z" fill="#fde7c4" />
          <path
            d="M140 175 L260 175"
            stroke="#4ade80"
            strokeWidth="10"
            strokeLinecap="round"
          />
          <path
            d="M150 158 L250 158"
            stroke="#fca5a5"
            strokeWidth="9"
            strokeLinecap="round"
          />
        </g>
      );
    case "fish":
      return (
        <g>
          <ellipse cx="200" cy="175" rx="140" ry="52" fill="#ffffff" />
          <ellipse cx="200" cy="175" rx="118" ry="40" fill="#f1f5f9" />
          <path
            d="M120 175 Q185 120 255 175 Q185 230 120 175Z"
            fill="#fdba74"
          />
          <path d="M255 175 L295 148 L290 202 Z" fill="#fb923c" />
          <circle cx="145" cy="170" r="5" fill="#0f172a" />
          <path
            d="M175 160 q10 15 0 30 M205 158 q10 17 0 34"
            stroke="#ffffff"
            strokeWidth="4"
            fill="none"
            opacity=".7"
          />
          <circle cx="250" cy="208" r="8" fill="#4ade80" />
          <circle cx="160" cy="210" r="7" fill="#facc15" />
        </g>
      );
    default:
      return (
        <g>
          <ellipse cx="200" cy="175" rx="140" ry="52" fill="#ffffff" />
          <ellipse cx="200" cy="175" rx="118" ry="40" fill="#f1f5f9" />
          <ellipse cx="160" cy="168" rx="52" ry="26" fill="#fefce8" />
          <ellipse
            cx="160"
            cy="168"
            rx="52"
            ry="26"
            fill="none"
            stroke="#e7e5e4"
            strokeWidth="2"
          />
          <ellipse cx="238" cy="172" rx="44" ry="22" fill="#4ade80" />
          <ellipse cx="225" cy="160" rx="26" ry="14" fill="#fb923c" />
          <circle cx="262" cy="160" r="8" fill="#ef4444" />
        </g>
      );
  }
}

export function DishImage({ dish, className = "" }) {
  if (dish.photoUrl) {
    return (
      <img
        src={dish.photoUrl}
        alt={dish.name}
        loading="lazy"
        className={`block aspect-[4/3] w-full object-cover ${className}`}
      />
    );
  }
  const meal = dish.meals?.[0];
  const tint = TINTS[meal] ?? TINTS.lunch;
  const dot = DOTS[meal] ?? DOTS.lunch;
  return (
    <svg
      role="img"
      aria-label={dish.name}
      viewBox="0 0 400 300"
      className={`block aspect-[4/3] w-full ${className}`}
    >
      <rect width="400" height="300" fill={tint} />
      <circle cx="350" cy="40" r="70" fill={dot} opacity=".45" />
      <circle cx="40" cy="270" r="50" fill={dot} opacity=".35" />
      <ellipse
        cx="200"
        cy="240"
        rx="130"
        ry="12"
        fill="#0f172a"
        opacity="0.07"
      />
      <Food kind={kindOf(dish.name)} />
    </svg>
  );
}
