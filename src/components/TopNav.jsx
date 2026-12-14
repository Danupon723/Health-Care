"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth";
import { LogoMark } from "./Logo";

const TABS = [
  { href: "/", label: "ดัชนีมวลกาย" },
  { href: "/food", label: "อาหารตามโรค" },
  { href: "/exercise", label: "ออกกำลังกาย" },
];

export function TopNav() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, signOut } = useAuth();
  const tabs = user?.isAdmin ? [...TABS, { href: "/admin", label: "จัดการเมนู" }] : TABS;
  const name = user?.name ?? "";

  async function onSignOut() {
    await signOut();
    router.replace("/login");
  }
  const isActive = (href) => (href === "/" ? pathname === "/" : pathname.startsWith(href));

  return (
    <header className="flex flex-wrap items-center gap-4 bg-ink px-[max(4vw,16px)] py-3 text-white">
      <Link href="/" className="flex min-w-0 flex-1 items-center gap-2.5 font-serif text-[15px] leading-snug font-bold text-white no-underline sm:max-w-[17rem] sm:flex-none sm:text-lg">
        <span className="shrink-0">
          <LogoMark />
        </span>
        เว็บไซต์แนะนำการดูแลสุขภาพและโภชนาการ
      </Link>
      <nav
        aria-label="เมนูหลัก"
        className="order-3 -mx-1 flex w-full gap-1.5 overflow-x-auto px-1 sm:order-none sm:w-auto sm:flex-1"
      >
        {tabs.map((tab) => (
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
      {user && (
        <div className="ml-auto flex shrink-0 items-center gap-2 sm:gap-3">
          <span className="flex items-center gap-2" title={user.email ?? undefined}>
            {user.photoURL ? (
              // eslint-disable-next-line @next/next/no-img-element -- รูปโปรไฟล์ Google เป็น URL ภายนอก
              <img src={user.photoURL} alt="" referrerPolicy="no-referrer" className="size-[34px] rounded-full" />
            ) : (
              <span
                aria-hidden="true"
                className="flex size-[34px] items-center justify-center rounded-full bg-accent font-bold text-black"
              >
                {name.charAt(0).toUpperCase()}
              </span>
            )}
            <span className="hidden max-w-40 truncate sm:inline">{name}</span>
          </span>
          <button
            type="button"
            onClick={onSignOut}
            className="flex min-h-11 cursor-pointer items-center rounded-[10px] border border-[#5f9c84] px-2.5 text-[15px] text-white hover:bg-white/10 sm:px-3.5 sm:text-base"
          >
            ออกจากระบบ
          </button>
        </div>
      )}
    </header>
  );
}
