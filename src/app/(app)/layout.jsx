import { AuthGate } from "@/components/AuthGate";
import { Footer } from "@/components/Footer";
import { TopNav } from "@/components/TopNav";

export default function AppLayout({ children }) {
  return (
    <>
      <TopNav />
      <AuthGate>{children}</AuthGate>
      <Footer />
    </>
  );
}
