import { Suspense } from "react";
import { PageBody, PageHero } from "@/components/PageHero";
import { ExercisePlanner } from "./ExercisePlanner";

export const metadata = { title: "ออกกำลังกาย" };

export default function ExercisePage() {
  return (
    <>
      <PageHero
        eyebrow="26 ท่า · 7 ส่วนของร่างกาย"
        title="ออกกำลังกายตามสัดส่วน"
        intro="เลือกส่วนที่อยากกระชับ เลือกระดับ แล้วกดเริ่ม ระบบจัดคอร์สและจับเวลาให้ทีละท่า"
      />
      <PageBody>
        <Suspense fallback={<p className="rounded-[22px] bg-white p-6 text-muted">กำลังโหลด…</p>}>
          <ExercisePlanner />
        </Suspense>
        <p className="mt-6 text-sm text-muted">ถ้ามีโรคประจำตัว ปวดข้อ หรือเพิ่งผ่าตัด ควรปรึกษาแพทย์ก่อนออกกำลังกาย</p>
      </PageBody>
    </>
  );
}
