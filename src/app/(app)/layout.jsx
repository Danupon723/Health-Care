import { Footer } from "@/components/Footer";
import { TopNav } from "@/components/TopNav";

export default function AppLayout({ children }) {
  return (
    <>
      <TopNav />
      {children}
      <Footer />
    </>
  );
}
