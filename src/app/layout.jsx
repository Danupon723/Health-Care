import { Lora, Noto_Sans_Thai, Noto_Serif_Thai, Raleway } from "next/font/google";
import { AuthProvider } from "@/lib/auth";
import "./globals.css";

const raleway = Raleway({ variable: "--font-raleway", subsets: ["latin"] });
const lora = Lora({ variable: "--font-lora", subsets: ["latin"], weight: ["500", "600", "700"] });
const notoSansThai = Noto_Sans_Thai({
  variable: "--font-noto-sans-thai",
  subsets: ["thai", "latin"],
  weight: ["400", "500", "600", "700"],
});
const notoSerifThai = Noto_Serif_Thai({
  variable: "--font-noto-serif-thai",
  subsets: ["thai", "latin"],
  weight: ["500", "600", "700"],
});

export const metadata = {
  title: { default: "เว็บไซต์แนะนำการดูแลสุขภาพและโภชนาการ", template: "%s · เว็บไซต์แนะนำการดูแลสุขภาพและโภชนาการ" },
  description: "วัด BMI เมนูอาหารตามโรคประจำตัว และคอร์สออกกำลังกายพร้อมนาฬิกาจับเวลา",
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="th"
      className={`${raleway.variable} ${lora.variable} ${notoSansThai.variable} ${notoSerifThai.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col bg-mint text-ink">
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  );
}
