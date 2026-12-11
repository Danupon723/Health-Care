// ตั้งหรือถอนสิทธิ์แอดมินให้บัญชีผู้ใช้ (รันบนเครื่องตัวเองเท่านั้น)
//
// วิธีใช้:
//   1) Firebase console > Project settings > Service accounts > Generate new private key
//      เก็บไฟล์ไว้นอกโฟลเดอร์ repo (ห้าม commit)
//   2) npm install --no-save firebase-admin
//   3) GOOGLE_APPLICATION_CREDENTIALS=/path/to/key.json node scripts/set-admin.mjs you@example.com
//      ถอนสิทธิ์: เพิ่ม --remove ต่อท้าย
//   4) ให้ผู้ใช้คนนั้นออกจากระบบแล้วเข้าใหม่ สิทธิ์จึงจะมีผล
import { applicationDefault, initializeApp } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";

const [email, flag] = process.argv.slice(2);
if (!email) {
  console.error("ใส่อีเมลด้วย เช่น node scripts/set-admin.mjs you@example.com [--remove]");
  process.exit(1);
}

initializeApp({ credential: applicationDefault() });
const auth = getAuth();
const user = await auth.getUserByEmail(email);
const admin = flag !== "--remove";
await auth.setCustomUserClaims(user.uid, { ...(user.customClaims || {}), admin });
console.log(`${admin ? "ตั้ง" : "ถอน"}สิทธิ์แอดมินให้ ${email} (uid ${user.uid}) แล้ว`);
