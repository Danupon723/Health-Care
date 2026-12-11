import { AuthGate } from "@/components/AuthGate";
import { Card, PageBody, PageHero } from "@/components/PageHero";

export const metadata = { title: "จัดการเมนู" };

export default function AdminPage() {
  return (
    <AuthGate adminOnly>
      <PageHero title="จัดการเมนูอาหาร" intro="เพิ่ม แก้ไข และเผยแพร่เมนูอาหาร พร้อมรูปและสูตร" />
      <PageBody>
        <Card>หน้าแอดมินจะมาในขั้นที่ 6</Card>
      </PageBody>
    </AuthGate>
  );
}
