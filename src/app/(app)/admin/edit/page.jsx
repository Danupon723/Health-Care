import { Suspense } from "react";
import { AuthGate } from "@/components/AuthGate";
import { DishEditor } from "./DishEditor";

export const metadata = { title: "เพิ่ม / แก้ไขเมนู" };

export default function EditDishPage() {
  return (
    <AuthGate adminOnly>
      <Suspense fallback={<p className="p-10 text-muted">กำลังโหลด…</p>}>
        <DishEditor />
      </Suspense>
    </AuthGate>
  );
}
