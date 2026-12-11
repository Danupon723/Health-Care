"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LogoMark } from "./Logo";

const TABS = [
  { href: "/", label: "ดัชนีมวลกาย" },
  { href: "/food", label: "อาหารตามโรค" },
  { href: "/exercise", label: "ออกกำลังกาย" },
];

export function TopNav() {
  const pathname = usePathname();
  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));

  return (
    <header className="flex flex-wrap items-center gap-4 bg-ink px-[max(4vw,16px)] py-3 text-white">
      <Link href="/" className="flex items-center gap-2.5 font-serif text-[22px] font-bold text-white no-underline">
        <LogoMark />
        กินดี ฟิตดี
      </Link>
      <nav
        aria-label="เมนูหลัก"
        className="order-3 -mx-1 flex w-full gap-1.5 overflow-x-auto px-1 sm:order-none sm:w-auto sm:flex-1"
      >
        {TABS.map((tab) => (
          <Link
            key={tab.href}
            href={tab.href}
            aria-current={isActive(tab.href) ? "page" : undefined}
            className={`flex min-h-11 shrink-0 items-center rounded-full px-3.5 font-semibold sm:px-[18px] whitespace-nowrap no-underline ${
              isActive(tab.href) ? "bg-brand-soft text-ink" : "text-[#e6f4ec] hover:bg-white/10"
            }`}
          >
            {tab.label}
          </Link>
        ))}
      </nav>
      <div className="ml-auto flex items-center gap-2 sm:gap-3">
        <span className="flex items-center gap-2">
          <span
            aria-hidden="true"
            className="flex size-[34px] items-center justify-center rounded-full bg-accent font-bold text-black"
          >
            ผ
          </span>
          <span className="hidden sm:inline">ผู้เยี่ยมชม</span>
        </span>
        <Link
          href="/login"
          className="flex min-h-11 items-center rounded-[10px] border border-[#5f9c84] px-3.5 text-white no-underline hover:bg-white/10"
        >
          ออกจากระบบ
        </Link>
      </div>
    </header>
  );
}
