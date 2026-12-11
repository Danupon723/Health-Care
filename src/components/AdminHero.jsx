import { HeroDecor } from "./PageHero";

export function AdminHero({ title, intro, action }) {
  return (
    <section className="relative overflow-hidden bg-brand-strong px-[max(4vw,16px)] pt-10 pb-24 text-[#f3fbf6]">
      <HeroDecor />
      <div className="animate-rise relative mx-auto flex max-w-[1200px] flex-wrap items-end justify-between gap-4">
        <div>
          <span className="inline-block rounded-full bg-accent px-3 py-0.5 text-sm font-semibold text-black">เฉพาะแอดมิน</span>
          <h1 className="mt-2 font-serif text-4xl font-bold">{title}</h1>
          {intro && <p className="text-[17px] text-[#d4eee0]">{intro}</p>}
        </div>
        {action}
      </div>
    </section>
  );
}
