# Health Care: เว็บไซต์กินดี ฟิตดี

เว็บไซต์สุขภาพและโภชนาการ (ชื่อชั่วคราว "กินดี ฟิตดี"): วัด BMI, เมนูอาหารตามโรคประจำตัว 14 กลุ่ม พร้อมปริมาณเครื่องปรุง, คอร์สออกกำลังกายตามส่วนของร่างกายพร้อมนาฬิกาจับเวลา และหน้าแอดมินจัดการเมนู

> สถานะ: **กำลังสร้างเว็บ** ทีละขั้นตามแผน (ยังไม่ได้ deploy)

## โครงสร้าง repo

| โฟลเดอร์ | มีอะไร |
| --- | --- |
| [`plan/`](plan/) | [แผนเว็บไซต์](plan/website-plan.md) (ฟีเจอร์ทุกหน้า ข้อมูลโรค เมนู ท่าออกกำลังกาย) และ [แผน deploy](plan/deploy-plan.md) ด้วย Firebase + Vercel |
| [`src/`](src/) | โค้ดเว็บ (React + Next.js App Router เขียนด้วย JavaScript + Tailwind CSS) |
| [`design/`](design/) | ไฟล์ mockup ทุกหน้า รูปอาหารพร้อมเครดิต แผนผังการเชื่อมหน้า และ design system ([อ่านเพิ่ม](design/README.md)) |

## รันบนเครื่อง

ต้องมี Node.js 20 ขึ้นไป

```bash
npm install
npm run dev
```

แล้วเปิด http://localhost:3000

## ลิงก์

- เอกสารแผน (ฉบับแก้ไขล่าสุด): https://claude.ai/artifact/42wKjqHPYFywiLrUKmBPpi
- แคนวาสดีไซน์: https://claude.ai/artifact/8nAVqmGUpzn7i4JgCqirgi

## เทคโนโลยีที่วางแผนไว้

- โฮสต์: Vercel
- ล็อกอิน: Firebase Authentication (อีเมล-รหัสผ่าน และ Google)
- ข้อมูล: Cloud Firestore
- รูปอาหารที่แอดมินอัปโหลด: Cloud Storage for Firebase

ข้อมูลในเว็บนี้ใช้เพื่อความรู้ทั่วไป ไม่แทนคำแนะนำของแพทย์หรือนักกำหนดอาหาร
