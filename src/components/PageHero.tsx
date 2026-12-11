export function PageHero({ title, intro }: { title: string; intro: string }) {
  return (
    <section className="bg-brand-strong px-[max(4vw,16px)] pt-10 pb-24 text-[#f3fbf6]">
      <div className="mx-auto max-w-[1200px]">
        <h1 className="mb-2 font-serif text-4xl leading-tight font-bold tracking-tight sm:text-[44px]">{title}</h1>
        <p className="max-w-[680px] text-[17px] text-[#d4eee0]">{intro}</p>
      </div>
    </section>
  );
}

export function PageBody({ children }: { children: React.ReactNode }) {
  return (
    <main className="-mt-16 flex-1 px-[max(4vw,16px)] pb-12">
      <div className="mx-auto max-w-[1200px]">{children}</div>
    </main>
  );
}

export function Card({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <div className={`rounded-[22px] border border-mint-line bg-white p-7 ${className}`}>{children}</div>;
}
