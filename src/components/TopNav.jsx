"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth";
import { LogoMark } from "./Logo";
import { IconBowl, IconLogout, IconRun, IconScale, IconSettings } from "./Icons";

const TABS = [
  { href: "/", label: "ดัชนีมวลกาย", short: "BMI", Icon: IconScale },
  { href: "/food", label: "อาหารตามโรค", short: "อาหาร", Icon: IconBowl },
  { href: "/exercise", label: "ออกกำลังกาย", short: "ออกกำลัง", Icon: IconRun },
];
const ADMIN_TAB = { href: "/admin", label: "จัดการเมนู", short: "จัดการ", Icon: IconSettings };

function Avatar({ user }) {
  const name = user?.name ?? "";
  if (user?.photoURL) {
    return (
      // eslint-disable-next-line @next/next/no-img-element -- รูปโปรไฟล์ Google เป็น URL ภายนอก
      <img src={user.photoURL} alt="" referrerPolicy="no-referrer" className="size-9 rounded-full ring-2 ring-brand-soft" />
    );
  }
  return (
    <span aria-hidden="true" className="flex size-9 items-center justify-center rounded-full bg-accent font-bold text-black ring-2 ring-white/20">
      {name.charAt(0).toUpperCase() || "?"}
    </span>
  );
}

export function TopNav() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, signOut } = useAuth();
  const tabs = user?.isAdmin ? [...TABS, ADMIN_TAB] : TABS;

  async function onSignOut() {
    await signOut();
    router.replace("/login");
  }
  const isActive = (href) => (href === "/" ? pathname === "/" : pathname.startsWith(href));

  return (
    <>
      <header className="sticky top-0 z-30 border-b border-white/10 bg-ink/95 text-white backdrop-blur supports-[backdrop-filter]:bg-ink/85">
        <div className="mx-auto flex max-w-[1240px] items-center gap-4 px-[max(4vw,16px)] py-2.5">
          <Link href="/" className="group flex items-center gap-2.5 font-serif text-[22px] font-bold text-white no-underline">
            <span className="transition-transform duration-300 group-hover:rotate-[-12deg]">
              <LogoMark />
            </span>
            กินดี ฟิตดี
          </Link>

          {/* แท็บบนจอใหญ่ */}
          <nav aria-label="เมนูหลัก" className="hidden flex-1 gap-1 md:flex">
            {tabs.map(({ href, label, Icon }) => {
              const active = isActive(href);
              return (
                <Link
                  key={href}
                  href={href}
                  aria-current={active ? "page" : undefined}
                  className={`flex min-h-11 items-center gap-2 rounded-full px-4 font-semibold whitespace-nowrap no-underline ${
                    active ? "bg-brand-soft text-ink" : "text-[#d7ebe1] hover:bg-white/10 hover:text-white"
                  }`}
                >
                  <Icon size={19} />
                  {label}
                </Link>
              );
            })}
          </nav>

          {user && (
            <div className="ml-auto flex items-center gap-2 sm:gap-3">
              <span className="flex items-center gap-2.5" title={user.email ?? undefined}>
                <Avatar user={user} />
                <span className="hidden max-w-40 flex-col leading-tight sm:flex">
                  <span className="text-xs text-[#a8c9b9]">{user.isGuest ? "โหมดทดลองใช้" : "สวัสดี"}</span>
                  <span className="truncate font-semibold">{user.name}</span>
                </span>
              </span>
              <button
                type="button"
                onClick={onSignOut}
                aria-label="ออกจากระบบ"
                className="flex min-h-11 min-w-11 cursor-pointer items-center justify-center gap-2 rounded-xl border border-white/20 px-3 text-white hover:border-white/40 hover:bg-white/10"
              >
                <IconLogout size={19} />
                <span className="hidden lg:inline">ออกจากระบบ</span>
              </button>
            </div>
          )}
        </div>
      </header>

      {/* แถบเมนูล่างบนมือถือ */}
      <nav
        aria-label="เมนูหลัก (มือถือ)"
        className="fixed inset-x-0 bottom-0 z-30 border-t border-mint-line bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur md:hidden"
      >
        <ul className="mx-auto flex max-w-md">
          {tabs.map(({ href, short, Icon }) => {
            const active = isActive(href);
            return (
              <li key={href} className="flex-1">
                <Link
                  href={href}
                  aria-current={active ? "page" : undefined}
                  className={`relative flex min-h-16 flex-col items-center justify-center gap-0.5 text-[13px] font-semibold no-underline ${
                    active ? "text-brand-strong" : "text-muted"
                  }`}
                >
                  <span
                    className={`flex h-8 w-14 items-center justify-center rounded-full transition-colors ${
                      active ? "bg-mint text-brand-strong" : ""
                    }`}
                  >
                    <Icon size={21} />
                  </span>
                  {short}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </>
  );
}
