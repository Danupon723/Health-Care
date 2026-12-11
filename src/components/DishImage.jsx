/* eslint-disable @next/next/no-img-element -- รูปจากแอดมินอาจเป็น URL ภายนอก (Firebase Storage) */
const TINTS = { breakfast: "#fde68a", lunch: "#bbf7d0", dinner: "#fed7aa", snack: "#fbcfe8" };

export function DishImage({ dish, className = "" }) {
  if (dish.photoUrl) {
    return <img src={dish.photoUrl} alt={dish.name} loading="lazy" className={`block aspect-[4/3] w-full object-cover ${className}`} />;
  }
  const tint = TINTS[dish.meals?.[0]] ?? "#bbf7d0";
  return (
    <svg role="img" aria-label={dish.name} viewBox="0 0 400 300" className={`block aspect-[4/3] w-full ${className}`}>
      <rect width="400" height="300" fill={tint} />
      <ellipse cx="200" cy="232" rx="130" ry="14" fill="#0f172a" opacity="0.08" />
      <path d="M80 150 Q200 300 320 150 Z" fill="#ffffff" />
      <ellipse cx="200" cy="150" rx="120" ry="26" fill="#f8fafc" />
      <ellipse cx="170" cy="146" rx="42" ry="14" fill="#86efac" />
      <ellipse cx="230" cy="150" rx="36" ry="12" fill="#fdba74" />
      <circle cx="205" cy="138" r="9" fill="#ef4444" />
    </svg>
  );
}
