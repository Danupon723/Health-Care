import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "เข้าสู่ระบบ" };

export default function LoginPage() {
  return (
    <main className="flex flex-1 items-center justify-center p-6">
      <div className="rounded-[22px] border border-mint-line bg-white p-8 text-center">
        <p className="mb-4">หน้าเข้าสู่ระบบจะมาในขั้นที่ 2</p>
        <Link href="/" className="font-semibold text-brand-strong">
          กลับหน้าแรก
        </Link>
      </div>
    </main>
  );
}
