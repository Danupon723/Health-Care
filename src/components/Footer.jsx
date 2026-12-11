import Link from "next/link";
import { LogoMark } from "./Logo";

export function Footer() {
  return (
    <footer className="border-t border-mint-line bg-white px-[max(4vw,16px)] pt-8 pb-24 text-sm text-muted md:pb-8">
      <div className="mx-auto flex max-w-[1200px] flex-wrap items-start justify-between gap-6">
        <div className="max-w-md">
          <p className="mb-1.5 flex items-center gap-2 font-serif text-lg font-bold text-ink">
            <LogoMark size={26} /> กินดี ฟิตดี
          </p>
          <p>กินให้ถูกโรค ขยับให้ถูกส่วน ข้อมูลในเว็บนี้ใช้เพื่อความรู้ทั่วไป ไม่แทนคำแนะนำของแพทย์หรือนักกำหนดอาหาร</p>
        </div>
        <nav aria-label="ลิงก์ท้ายเว็บ" className="flex flex-wrap gap-x-6 gap-y-2">
          <Link href="/" className="text-brand-strong underline-offset-4 hover:underline">
            วัด BMI
          </Link>
          <Link href="/food" className="text-brand-strong underline-offset-4 hover:underline">
            เมนูตามโรค
          </Link>
          <Link href="/exercise" className="text-brand-strong underline-offset-4 hover:underline">
            คอร์สออกกำลังกาย
          </Link>
        </nav>
      </div>
    </footer>
  );
}
