# Health Care: เว็บไซต์แนะนำการดูแลสุขภาพและโภชนาการ

เว็บไซต์แนะนำการดูแลสุขภาพและโภชนาการ: วัด BMI, เมนูอาหารตามโรคประจำตัว 14 กลุ่ม พร้อมปริมาณเครื่องปรุง, คอร์สออกกำลังกายตามส่วนของร่างกายพร้อมนาฬิกาจับเวลา และหน้าแอดมินจัดการเมนู

> สถานะ: **กำลังสร้างเว็บ** ทีละขั้นตามแผน (ยังไม่ได้ deploy)

## โครงสร้าง repo

| โฟลเดอร์ | มีอะไร |
| --- | --- |
| [`plan/`](plan/) | [แผนเว็บไซต์](plan/website-plan.md) (ฟีเจอร์ทุกหน้า ข้อมูลโรค เมนู ท่าออกกำลังกาย) และ [แผน deploy](plan/deploy-plan.md) ด้วย Firebase + Vercel |
| [`src/`](src/) | โค้ดเว็บ (React + Next.js App Router เขียนด้วย JavaScript + Tailwind CSS) |
| [`design/`](design/) | ไฟล์ mockup ทุกหน้า รูปอาหารพร้อมเครดิต แผนผังการเชื่อมหน้า และ design system ([อ่านเพิ่ม](design/README.md)) |

## รันบนเครื่อง

ต้องมี Node.js 22 ขึ้นไป

```bash
npm install
npm run dev
```

แล้วเปิด http://localhost:3000

ถ้ายังไม่ได้ใส่ค่า Firebase เว็บจะทำงานใน **โหมดทดลอง** (เก็บข้อมูลในเบราว์เซอร์) สมัครด้วยอีเมล `admin@demo.local` จะได้สิทธิ์แอดมินเพื่อลองหน้าจัดการเมนู

## ไฟล์ตั้งค่า Firebase (เตรียมไว้สำหรับ deploy)

| ไฟล์ | ใช้ทำอะไร |
| --- | --- |
| [`.env.example`](.env.example) | ค่าที่ต้องใส่ใน `.env.local` และใน Vercel (คัดลอกจาก Firebase console > Project settings > Your apps) |
| [`firestore.rules`](firestore.rules) | ทุกคนอ่านได้เฉพาะเมนูที่เผยแพร่แล้ว, แอดมินแก้เมนูได้, ข้อมูล BMI และประวัติออกกำลังกายเจ้าของบัญชีเท่านั้นที่เห็น |
| [`storage.rules`](storage.rules) | ทุกคนดูรูปเมนูได้, แอดมินเท่านั้นที่อัปโหลดได้ (รูปไม่เกิน 5 MB) |
| [`firebase.json`](firebase.json) | ให้ `firebase deploy --only firestore:rules,storage` รู้ว่าใช้ไฟล์ไหน |
| [`scripts/set-admin.mjs`](scripts/set-admin.mjs) | อีกทางเลือกในการตั้งแอดมินด้วย custom claim (รันบนเครื่องตัวเองด้วย service account key ห้าม commit key) |

**ตั้งแอดมินแบบง่าย:** เข้าเว็บด้วยบัญชีที่จะเป็นแอดมินหนึ่งครั้ง, คัดลอก User UID จาก Firebase console > Authentication > Users, แล้วไปที่ Firestore > Start collection ชื่อ `admins` ใช้ UID นั้นเป็น Document ID (ใส่ฟิลด์อะไรก็ได้ เช่น `note: "owner"`) จากนั้นออกจากระบบแล้วเข้าใหม่

หลังตั้ง Firebase เสร็จ ให้แอดมินเข้าหน้า "จัดการเมนู" แล้วกด "นำเข้าเมนูเริ่มต้น" เพื่อใส่ 40 เมนูลงฐานข้อมูล

## ลิงก์

- เอกสารแผน (ฉบับแก้ไขล่าสุด): https://claude.ai/artifact/42wKjqHPYFywiLrUKmBPpi
- แคนวาสดีไซน์: https://claude.ai/artifact/8nAVqmGUpzn7i4JgCqirgi

## เทคโนโลยีที่วางแผนไว้

- โฮสต์: Vercel
- ล็อกอิน: Firebase Authentication (อีเมล-รหัสผ่าน และ Google)
- ข้อมูล: Cloud Firestore
- รูปอาหารที่แอดมินอัปโหลด: Cloud Storage for Firebase

ข้อมูลในเว็บนี้ใช้เพื่อความรู้ทั่วไป ไม่แทนคำแนะนำของแพทย์หรือนักกำหนดอาหาร
