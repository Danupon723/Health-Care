export function HealthyPlateArt() {
  return (
    <svg role="img" aria-label="จานอาหารสุขภาพและคนออกกำลังกาย" viewBox="0 0 420 300" className="block h-auto w-full max-w-[440px]">
      <circle cx="150" cy="160" r="120" fill="#0f7a59" />
      <ellipse cx="150" cy="250" rx="110" ry="14" fill="#063a2a" opacity="0.5" />
      <ellipse cx="150" cy="170" rx="112" ry="62" fill="#ffffff" />
      <ellipse cx="150" cy="170" rx="88" ry="46" fill="#f2f6f2" />
      <ellipse cx="112" cy="162" rx="44" ry="26" fill="#c79d70" />
      <ellipse cx="185" cy="155" rx="38" ry="22" fill="#f2875a" />
      <ellipse cx="160" cy="194" rx="40" ry="16" fill="#5fb545" />
      <circle cx="196" cy="190" r="10" fill="#e5483b" />
      <circle cx="120" cy="196" r="8" fill="#e5483b" />
      <ellipse cx="100" cy="150" rx="12" ry="5" fill="#ffffff" opacity="0.5" />
      <g transform="translate(250 70) scale(0.95)" strokeLinecap="round" fill="none">
        <polyline points="100,54 82,34 66,16" stroke="#10B981" strokeWidth="9" />
        <polyline points="100,102 86,130 76,157" stroke="#10B981" strokeWidth="9" />
        <line x1="100" y1="54" x2="100" y2="102" stroke="#ffffff" strokeWidth="12" />
        <circle cx="100" cy="40" r="11" fill="#ffffff" />
        <polyline points="100,54 118,34 134,16" stroke="#ffffff" strokeWidth="9" />
        <polyline points="100,102 114,130 124,157" stroke="#ffffff" strokeWidth="9" />
      </g>
    </svg>
  );
}

export function GoogleIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 48 48" aria-hidden="true">
      <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z" />
      <path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" />
      <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z" />
      <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z" />
    </svg>
  );
}
