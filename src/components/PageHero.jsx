// หัวหน้าเพจสีเขียว + ลวดลายวงกลมแบบ flat ด้านขวา
export function HeroDecor() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 400 260"
      className="pointer-events-none absolute top-0 right-0 hidden h-full w-auto opacity-90 sm:block"
      preserveAspectRatio="xMaxYMin slice"
    >
      <circle cx="330" cy="40" r="130" fill="#059669" />
      <circle cx="380" cy="190" r="70" fill="#065f46" />
      <circle cx="235" cy="70" r="16" fill="#10b981" />
      <circle cx="268" cy="196" r="9" fill="#ea580c" />
      <path d="M300 120 Q330 60 370 92 Q350 150 300 120Z" fill="#10b981" opacity=".55" />
    </svg>
  );
}

export function PageHero({ eyebrow, title, intro, children }) {
  return (
    <section className="relative overflow-hidden bg-brand-strong px-[max(4vw,16px)] pt-9 pb-24 text-[#f3fbf6] sm:pt-12">
      <HeroDecor />
      <div className="animate-rise relative mx-auto max-w-[1200px]">
        {eyebrow && (
          <span className="mb-3 inline-flex items-center gap-1.5 rounded-full bg-white/12 px-3 py-1 text-sm font-semibold text-[#d4eee0] ring-1 ring-white/15">
            {eyebrow}
          </span>
        )}
        <h1 className="mb-2 font-serif text-[34px] leading-tight font-bold tracking-tight text-balance sm:text-[46px]">{title}</h1>
        <p className="max-w-[640px] text-[17px] text-pretty text-[#d4eee0]">{intro}</p>
        {children}
      </div>
    </section>
  );
}

export function PageBody({ children }) {
  return (
    <main className="relative -mt-16 flex-1 px-[max(4vw,16px)] pb-28 md:pb-14">
      <div className="animate-rise-late mx-auto max-w-[1200px]">{children}</div>
    </main>
  );
}

export function Card({ children, className = "" }) {
  return <div className={`rounded-[24px] border border-mint-line bg-white p-5 sm:p-7 ${className}`}>{children}</div>;
}

/** หัวข้อการ์ด พร้อมไอคอนวงกลมด้านหน้า */
export function CardTitle({ icon, children, aside }) {
  return (
    <div className="mb-4 flex items-center gap-3">
      {icon && <span className="flex size-10 shrink-0 items-center justify-center rounded-2xl bg-mint text-brand-strong">{icon}</span>}
      <h2 className="font-serif text-[22px] leading-tight font-bold">{children}</h2>
      {aside && <div className="ml-auto">{aside}</div>}
    </div>
  );
}

/** หน้าว่าง: ไอคอน + ข้อความชวนทำ */
export function EmptyState({ icon, title, children, action }) {
  return (
    <div className="flex flex-col items-center gap-2 rounded-[20px] border-2 border-dashed border-mint-line px-5 py-8 text-center">
      {icon && <span className="mb-1 flex size-14 items-center justify-center rounded-full bg-mint text-brand-strong">{icon}</span>}
      <p className="font-serif text-lg font-bold">{title}</p>
      {children && <p className="max-w-sm text-[15px] text-muted">{children}</p>}
      {action && <div className="mt-2">{action}</div>}
    </div>
  );
}

/** โครงหน้าระหว่างโหลด (skeleton) */
export function PageSkeleton() {
  return (
    <div role="status" aria-live="polite" className="flex flex-1 flex-col">
      <span className="sr-only">กำลังโหลด…</span>
      <div className="bg-brand-strong px-[max(4vw,16px)] pt-12 pb-24">
        <div className="mx-auto max-w-[1200px] space-y-3">
          <div className="skeleton-dark h-10 w-72 max-w-full rounded-xl" />
          <div className="skeleton-dark h-5 w-[520px] max-w-full rounded-lg" />
        </div>
      </div>
      <div className="-mt-16 px-[max(4vw,16px)] pb-12">
        <div className="mx-auto grid max-w-[1200px] gap-5 md:grid-cols-[1fr_1.4fr]">
          <div className="space-y-4 rounded-[24px] border border-mint-line bg-white p-7">
            <div className="skeleton h-7 w-40 rounded-lg" />
            <div className="skeleton h-12 rounded-xl" />
            <div className="skeleton h-12 rounded-xl" />
            <div className="skeleton h-12 rounded-xl" />
          </div>
          <div className="space-y-4 rounded-[24px] border border-mint-line bg-white p-7">
            <div className="skeleton h-40 rounded-2xl" />
            <div className="grid grid-cols-2 gap-3">
              <div className="skeleton h-20 rounded-2xl" />
              <div className="skeleton h-20 rounded-2xl" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
