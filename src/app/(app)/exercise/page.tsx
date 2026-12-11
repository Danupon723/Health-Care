import type { Metadata } from "next";
import { Card, PageBody, PageHero } from "@/components/PageHero";

export const metadata: Metadata = { title: "ออกกำลังกาย" };

export default function ExercisePage() {
  return (
    <>
      <PageHero
        title="ออกกำลังกายตามส่วนที่อยากกระชับ"
        intro="เลือกส่วนของร่างกายและระดับ แล้วเว็บจัดคอร์สพร้อมนาฬิกาจับเวลาให้"
      />
      <PageBody>
        <Card>หน้าออกกำลังกายจะมาในขั้นที่ 5</Card>
      </PageBody>
    </>
  );
}
