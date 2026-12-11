import { LogoMark } from "@/components/Logo";
import { HealthyPlateArt } from "@/components/Illustrations";
import { IconBowl, IconRun, IconScale } from "@/components/Icons";
import { LoginForm } from "./LoginForm";

export const metadata = { title: "เข้าสู่ระบบ" };

const FEATURES = [
  { Icon: IconScale, title: "วัด BMI แบบคนเอเชีย", text: "รู้น้ำหนักที่เหมาะ และพลังงานที่ควรกินต่อวัน" },
  { Icon: IconBowl, title: "เมนูตามโรคประจำตัว", text: "40 เมนูไทย บอกเครื่องปรุงเป็นช้อนชา ช้อนโต๊ะ" },
  { Icon: IconRun, title: "คอร์สออกกำลังกายพร้อมจับเวลา", text: "เลือกส่วนที่อยากกระชับ แล้วกดเริ่มได้เลย" },
];

export default function LoginPage() {
  return (
    <div className="flex min-h-dvh flex-wrap">
      <section className="relative flex flex-[1_1_480px] flex-col justify-center gap-4 overflow-hidden bg-brand-strong px-[max(5vw,24px)] py-6 text-[#f3fbf6] sm:gap-7 sm:py-14">
        <div className="relative flex items-center gap-3 font-serif text-[26px] font-bold">
          <LogoMark size={40} />
          กินดี ฟิตดี
        </div>
        <div className="relative hidden sm:block">
          <HealthyPlateArt />
        </div>
        <div className="relative">
          <h2 className="mb-2 font-serif text-2xl leading-tight font-bold sm:text-4xl">กินให้ถูกโรค ขยับให้ถูกส่วน</h2>
          <ul className="mt-5 hidden max-w-[480px] flex-col gap-4 sm:flex">
            {FEATURES.map(({ Icon, title, text }) => (
              <li key={title} className="flex items-start gap-3.5">
                <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-white/12 text-[#a7f3d0] ring-1 ring-white/15">
                  <Icon size={22} />
                </span>
                <span>
                  <strong className="block text-white">{title}</strong>
                  <span className="text-[15px] text-[#cfe9dc]">{text}</span>
                </span>
              </li>
            ))}
          </ul>
        </div>
      </section>
      <section className="flex flex-[1_1_480px] items-center justify-center bg-white px-[max(5vw,24px)] py-8 sm:py-14">
        <LoginForm />
      </section>
    </div>
  );
}
