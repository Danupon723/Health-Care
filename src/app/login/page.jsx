import { LogoMark } from "@/components/Logo";
import { HealthyPlateArt } from "@/components/Illustrations";
import { LoginForm } from "./LoginForm";

export const metadata = { title: "เข้าสู่ระบบ" };

export default function LoginPage() {
  return (
    <div className="flex min-h-dvh flex-wrap">
      <section className="flex flex-[1_1_480px] flex-col justify-center gap-4 bg-brand-strong px-[max(5vw,24px)] py-6 sm:gap-7 sm:py-14 text-[#f3fbf6]">
        <div className="flex items-center gap-3 font-serif text-xl leading-snug font-bold sm:text-2xl">
          <span className="shrink-0">
            <LogoMark size={40} />
          </span>
          เว็บไซต์แนะนำการดูแลสุขภาพและโภชนาการ
        </div>
        <div className="hidden sm:block">
          <HealthyPlateArt />
        </div>
        <div>
          <h2 className="mb-2 font-serif text-2xl sm:text-4xl leading-tight font-bold">กินให้ถูกโรค ขยับให้ถูกส่วน</h2>
          <p className="hidden max-w-[460px] text-[#d4eee0] sm:block">
            วัดค่า BMI ดูเมนูอาหารตามโรคประจำตัว และออกกำลังกายตามสัดส่วนที่อยากกระชับ ในที่เดียว
          </p>
        </div>
      </section>
      <section className="flex flex-[1_1_480px] items-center justify-center bg-white px-[max(5vw,24px)] py-8 sm:py-14">
        <LoginForm />
      </section>
    </div>
  );
}
