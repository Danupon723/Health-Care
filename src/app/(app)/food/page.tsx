import type { Metadata } from "next";
import { Card, PageBody, PageHero } from "@/components/PageHero";

export const metadata: Metadata = { title: "อาหารตามโรค" };

export default function FoodPage() {
  return (
    <>
      <PageHero
        title="อาหารตามโรคประจำตัว"
        intro="เลือกโรคหรือเป้าหมาย แล้วดูเมนูที่เหมาะ พร้อมปริมาณเครื่องปรุงเป็นช้อนชา ช้อนโต๊ะ"
      />
      <PageBody>
        <Card>หน้าอาหารตามโรคจะมาในขั้นที่ 4</Card>
      </PageBody>
    </>
  );
}
