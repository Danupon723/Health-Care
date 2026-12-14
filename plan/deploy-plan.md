# แผน Deploy: Firebase + Vercel (เว็บไซต์แนะนำการดูแลสุขภาพและโภชนาการ)

> สถานะ: **แผนเท่านั้น** ยังไม่ได้สร้างบัญชี โปรเจกต์ หรือ deploy ใด ๆ

## 1. แบ่งหน้าที่ของแต่ละบริการ

| ส่วน | ใช้บริการ | ทำอะไร |
| --- | --- | --- |
| โฮสต์หน้าเว็บ | Vercel | เก็บโค้ดหน้าเว็บ (เช่น Next.js หรือ React + Vite) build อัตโนมัติทุกครั้งที่ push ขึ้น GitHub |
| ล็อกอิน | Firebase Authentication | สมัคร/เข้าสู่ระบบด้วยอีเมล-รหัสผ่าน และ **Google** |
| ข้อมูล | Cloud Firestore | โรคประจำตัว เมนูอาหาร สูตร/เครื่องปรุง ท่าออกกำลังกาย ประวัติ BMI ของผู้ใช้ |
| รูปอาหาร | Cloud Storage for Firebase | รูปที่แอดมินอัปโหลดตอนเพิ่ม/แก้ไขเมนู |
| สิทธิ์แอดมิน | Firebase Custom Claims (`admin: true`) | แยกผู้ใช้ทั่วไปกับแอดมิน |

## 2. ระบบล็อกอิน (Firebase Auth)

1. เปิด provider **Email/Password**
2. เปิด provider **Google** (Authentication → Sign-in method → Google → ใส่ชื่อโปรเจกต์ที่ผู้ใช้เห็น + อีเมลซัพพอร์ต)
3. หน้าเว็บใช้ `signInWithPopup(auth, new GoogleAuthProvider())` (มือถือที่ popup ถูกบล็อกใช้ `signInWithRedirect`)
4. **Authorized domains**: เพิ่มโดเมนของ Vercel เช่น `ชื่อโปรเจกต์.vercel.app` และโดเมนจริงถ้ามี (`localhost` มีให้อยู่แล้ว) ถ้าไม่เพิ่ม ปุ่ม Google จะขึ้น error `auth/unauthorized-domain`
5. ผู้ใช้ที่ล็อกอินด้วย Google ครั้งแรก สร้างเอกสาร `users/{uid}` อัตโนมัติ (ชื่อ, รูป, วันที่สมัคร)
6. ปุ่ม "ทดลองใช้โดยไม่สมัคร" ใช้ Anonymous sign-in (เปิด provider Anonymous) หรือไม่ต้องล็อกอินเลยแต่ไม่บันทึกประวัติ

## 3. โครงข้อมูล Firestore

```
diseases/{diseaseId}      ชื่อโรค, ไอคอน, ข้อควรเลี่ยง, ลำดับ
dishes/{dishId}           ชื่อเมนู, diseaseIds[], มื้อ, แคลอรี, photoUrl, photoCredit, published
dishes/{dishId}/recipe    วัตถุดิบ[], เครื่องปรุง[{ชื่อ, ปริมาณ, หน่วย}], วิธีทำ[]
exercises/{poseId}        ชื่อท่า, ส่วนของร่างกาย[], รูปประกอบ, วิธีทำ
courses/{courseId}        ส่วนของร่างกาย, ระดับ, รายการท่า + เวลา/รอบ
users/{uid}               โปรไฟล์ (ทุกคนอ่าน/เขียนได้เฉพาะของตัวเอง)
users/{uid}/bmi/{id}      ประวัติ BMI
```

## 4. Security rules (หลักการ)

- ทุกคนอ่าน `diseases`, `dishes`, `exercises`, `courses` ได้ (เฉพาะที่ `published == true`)
- **เขียนได้เฉพาะแอดมิน** (`request.auth.token.admin == true`)
- `users/{uid}/**` อ่าน/เขียนได้เฉพาะเจ้าของ (`request.auth.uid == uid`)
- Storage: path `dishes/` อ่านได้ทุกคน เขียนได้เฉพาะแอดมิน จำกัดเป็นไฟล์รูป (`image/*`) ไม่เกิน 5 MB
- ตั้งแอดมินคนแรกด้วยสคริปต์ Firebase Admin SDK ครั้งเดียว (`setCustomUserClaims(uid, {admin: true})`) รันจากเครื่องตัวเอง ไม่ใส่ service account key ไว้ในโค้ดหน้าเว็บ

## 5. ตั้งค่าบน Vercel

1. เชื่อม Vercel กับ GitHub repo `Danupon723/Health-Care`
2. Environment Variables (ค่า config ของ Firebase เว็บแอป ไม่ใช่ความลับ แต่เก็บใน env เพื่อแยก dev/prod):
   `NEXT_PUBLIC_FIREBASE_API_KEY`, `..._AUTH_DOMAIN`, `..._PROJECT_ID`, `..._STORAGE_BUCKET`, `..._MESSAGING_SENDER_ID`, `..._APP_ID`
3. push ที่ branch `main` = production, branch อื่น/PR = preview URL
4. เอาโดเมน preview/production ไปใส่ใน Authorized domains ของ Firebase

## 6. ขั้นตอนตามลำดับ

1. สร้างโปรเจกต์ Firebase (เลือก region ของ Firestore/Storage เช่น `asia-southeast1` ถ้าเน้นความเร็วในไทย หรือ `us-central1` ถ้าเน้นโควตาฟรีของ Storage)
2. เพิ่ม Web App เอาค่า config
3. เปิด Auth: Email/Password, Google, (Anonymous)
4. สร้าง Firestore + ใส่ security rules
5. อัปเกรดเป็น Blaze แล้วเปิด Storage + rules (ดูหัวข้อค่าใช้จ่าย) และตั้ง **budget alert**
6. ใส่ข้อมูลเริ่มต้น (14 โรค, เมนู, ท่าออกกำลังกาย) ด้วยสคริปต์ seed
7. ตั้งแอดมินคนแรก
8. เชื่อม Vercel กับ GitHub ใส่ env แล้ว deploy
9. เพิ่มโดเมน Vercel ใน Authorized domains แล้วทดสอบล็อกอิน Google, อัปโหลดรูปด้วยบัญชีแอดมิน, ลองเขียนด้วยบัญชีธรรมดาต้องถูกปฏิเสธ

## 7. สิ่งที่เจ้าของเว็บต้องเตรียม

- บัญชี Google (สำหรับ Firebase Console)
- บัตรเครดิต/เดบิต สำหรับผูก Blaze plan (จำเป็นถ้าจะใช้ Storage อัปโหลดรูป)
- บัญชี Vercel (สมัครด้วย GitHub ได้)
- สิทธิ์ให้ Vercel เข้าถึง repo บน GitHub
- อีเมลบัญชีที่จะเป็นแอดมินคนแรก
- (ถ้ามี) โดเมนของตัวเอง

## 8. ค่าใช้จ่าย (เช็กเมื่อ 11 ธ.ค. 2026)

- **Vercel Hobby: ฟรี** ได้ Fast Data Transfer 100 GB/เดือน, Function Invocations 1 ล้านครั้ง, deploy ได้ 100 ครั้ง/วัน ถ้าเกินต้องรอ 30 วัน แผน Hobby สำหรับใช้ส่วนตัว/ไม่เชิงพาณิชย์ ถ้าเป็นเว็บธุรกิจควรใช้ Pro ($20/คน/เดือน) — [Vercel Hobby](https://vercel.com/docs/plans/hobby)
- **Firebase Auth + Firestore: ฟรีบน Spark** สำหรับเว็บขนาดเล็ก (Firestore มีโควตาฟรีรายวัน)
- **Cloud Storage for Firebase: ต้องใช้ Blaze (จ่ายตามใช้)** ตั้งแต่การเปลี่ยนแปลงที่ประกาศเมื่อ ก.ย. 2024 โปรเจกต์ Spark เข้าถึง bucket ไม่ได้ แต่บน Blaze ยังมีโควตาฟรีของ Cloud Storage "Always Free" ถ้า bucket อยู่ใน US-CENTRAL1 / US-EAST1 / US-WEST1 — [Firebase FAQ](https://firebase.google.com/docs/storage/faqs-storage-changes-announced-sept-2024)
- คาดว่าเว็บเล็ก ๆ (รูปไม่กี่ร้อยรูป ผู้ใช้ไม่มาก) อยู่ในโควตาฟรีเกือบทั้งหมด แต่ **ต้องตั้ง budget alert** เพราะ Blaze ไม่มีเพดานอัตโนมัติ
- ทางเลือกถ้าไม่อยากผูกบัตร: เก็บรูปใน Vercel Blob หรือบีบอัดรูปเล็ก ๆ แล้วเก็บลิงก์รูปจาก Wikimedia Commons ไปก่อน

## 9. ความเสี่ยงและวิธีรับมือ

| ความเสี่ยง | วิธีรับมือ |
| --- | --- |
| rules หลวม ใครก็แก้เมนูได้ | เขียนเฉพาะแอดมิน + ทดสอบด้วย Firebase Emulator ก่อน deploy |
| ค่าใช้จ่าย Blaze บานปลาย | budget alert, จำกัดขนาดรูป, ย่อรูปก่อนอัปโหลด |
| ปุ่ม Google ใช้ไม่ได้บนโดเมนใหม่ | เพิ่มโดเมนใน Authorized domains ทุกครั้ง |
| popup ถูกบล็อกบนมือถือ/ในแอป LINE | สำรองด้วย `signInWithRedirect` |
| ข้อมูลสุขภาพเป็นข้อมูลอ่อนไหว (PDPA) | เก็บเท่าที่จำเป็น, มีหน้านโยบายความเป็นส่วนตัว, ให้ผู้ใช้ลบประวัติได้ |
| คำแนะนำอาหาร/ออกกำลังกายผิดพลาด | ใส่ข้อความ "ไม่ใช่คำแนะนำทางการแพทย์ ปรึกษาแพทย์ก่อน" |
| ลิขสิทธิ์รูป | ใช้รูป CC/CC0 และแสดงเครดิต, รูปที่แอดมินอัปต้องมีช่องเครดิต |
| Vercel Hobby ไม่รองรับเชิงพาณิชย์ | ถ้าหารายได้ ย้ายไป Pro |
