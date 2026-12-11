// ข้อมูลส่วนตัวของผู้ใช้ (ประวัติ BMI, สถิติออกกำลังกาย)
// Firebase: users/{uid}/<collection>  ·  โหมดทดลอง: localStorage ของเบราว์เซอร์
import { addDoc, collection, deleteDoc, doc, getDocs, limit, orderBy, query, serverTimestamp } from "firebase/firestore";
import { getDb, isFirebaseConfigured } from "./firebase";

const demoKey = (uid, name) => `kd.demo.${name}.${uid}`;

function demoRead(uid, name) {
  try {
    return JSON.parse(localStorage.getItem(demoKey(uid, name))) ?? [];
  } catch {
    return [];
  }
}

function demoWrite(uid, name, items) {
  localStorage.setItem(demoKey(uid, name), JSON.stringify(items));
}

/** รายการล่าสุดก่อน แต่ละรายการมี id และ createdAt (มิลลิวินาที) */
export async function listEntries(uid, name, max = 20) {
  if (!isFirebaseConfigured) return demoRead(uid, name).slice(0, max);
  const snap = await getDocs(query(collection(getDb(), "users", uid, name), orderBy("createdAt", "desc"), limit(max)));
  return snap.docs.map((d) => {
    const data = d.data();
    return { ...data, id: d.id, createdAt: data.createdAt?.toMillis?.() ?? Date.now() };
  });
}

export async function addEntry(uid, name, data) {
  if (!isFirebaseConfigured) {
    const entry = { ...data, id: crypto.randomUUID(), createdAt: Date.now() };
    demoWrite(uid, name, [entry, ...demoRead(uid, name)]);
    return entry;
  }
  const ref = await addDoc(collection(getDb(), "users", uid, name), { ...data, createdAt: serverTimestamp() });
  return { ...data, id: ref.id, createdAt: Date.now() };
}

export async function deleteEntry(uid, name, id) {
  if (!isFirebaseConfigured) {
    demoWrite(uid, name, demoRead(uid, name).filter((e) => e.id !== id));
    return;
  }
  await deleteDoc(doc(getDb(), "users", uid, name, id));
}

export function formatThaiDate(ms) {
  return new Date(ms).toLocaleDateString("th-TH", { day: "numeric", month: "short", year: "numeric" });
}
