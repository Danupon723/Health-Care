import { Card, PageBody, PageHero } from "@/components/PageHero";

export default function BmiPage() {
  return (
    <>
      <PageHero
        title="วัดดัชนีมวลกาย (BMI)"
        intro="กรอกน้ำหนักและส่วนสูง ผลจะขึ้นทันทีตามเกณฑ์สำหรับคนเอเชีย พร้อมพลังงานที่ควรกินต่อวัน"
      />
      <PageBody>
        <Card>เครื่องคำนวณ BMI จะมาในขั้นที่ 3</Card>
      </PageBody>
    </>
  );
}
