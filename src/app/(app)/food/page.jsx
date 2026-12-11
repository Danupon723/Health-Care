import { Suspense } from "react";
import { PageBody, PageHero } from "@/components/PageHero";
import { FoodBrowser } from "./FoodBrowser";

export const metadata = { title: "อาหารตามโรค" };

export default function FoodPage() {
  return (
    <>
      <PageHero
        eyebrow="40 เมนู · 14 กลุ่มโรค"
        title="อาหารตามโรคประจำตัว"
        intro="เลือกโรคหรือเป้าหมายของคุณ แล้วดูเมนูที่เหมาะ ทุกจานบอกปริมาณเครื่องปรุงเป็นช้อนชา ช้อนโต๊ะ"
      />
      <PageBody>
        <Suspense fallback={<p className="rounded-[22px] bg-white p-6 text-muted">กำลังโหลดเมนู…</p>}>
          <FoodBrowser />
        </Suspense>
      </PageBody>
    </>
  );
}
