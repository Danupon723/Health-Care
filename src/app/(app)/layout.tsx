import { Footer } from "@/components/Footer";
import { TopNav } from "@/components/TopNav";

export default function AppLayout({ children }: LayoutProps<"/">) {
  return (
    <>
      <TopNav />
      {children}
      <Footer />
    </>
  );
}
