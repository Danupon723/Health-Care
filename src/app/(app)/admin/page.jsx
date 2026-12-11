import { AuthGate } from "@/components/AuthGate";
import { AdminDishList } from "./AdminDishList";

export const metadata = { title: "จัดการเมนู" };

export default function AdminPage() {
  return (
    <AuthGate adminOnly>
      <AdminDishList />
    </AuthGate>
  );
}
