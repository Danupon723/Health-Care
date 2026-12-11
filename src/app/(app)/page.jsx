import { PageBody, PageHero } from "@/components/PageHero";
import { BmiCalculator } from "./BmiCalculator";

export default function BmiPage() {
  return (
    <>
      <PageHero
        eyebrow="ขั้นแรกของสุขภาพดี"
        title="วัดดัชนีมวลกาย (BMI)"
        intro="กรอกน้ำหนักและส่วนสูง ผลจะขึ้นทันทีตามเกณฑ์สำหรับคนเอเชีย พร้อมพลังงานที่ควรกินต่อวัน"
      />
      <PageBody>
        <BmiCalculator />
      </PageBody>
    </>
  );
}
