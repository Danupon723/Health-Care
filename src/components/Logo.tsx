export function LogoMark({ size = 34 }: { size?: number }) {
  return (
    <svg aria-hidden="true" width={size} height={size} viewBox="0 0 34 34">
      <circle cx="17" cy="17" r="16" fill="#10B981" />
      <path d="M9 19 Q17 6 25 13 Q20 25 9 19 Z" fill="#047857" />
      <circle cx="23" cy="22" r="4" fill="#EA580C" />
    </svg>
  );
}
