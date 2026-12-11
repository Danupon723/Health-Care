// แหล่งข้อมูลเมนูอาหาร
// Firebase: คอลเลกชัน dishes (ถ้ายังว่าง ใช้เมนูเริ่มต้น) · โหมดทดลอง: เมนูเริ่มต้น + ที่แอดมินแก้ไว้ใน localStorage
import { collection, deleteDoc, doc, getDocs, query, serverTimestamp, setDoc, where, writeBatch } from "firebase/firestore";
import { getDownloadURL, getStorage, ref, uploadBytes } from "firebase/storage";
import { getDb, getFirebaseApp, isFirebaseConfigured } from "./firebase";
import { SEED_DISHES } from "@/data/dishes";

const DEMO_KEY = "kd.demo.dishes";

const toRows = (rows) => (rows ?? []).map((r) => (Array.isArray(r) ? { name: r[0], qty: r[1], unit: r[2] } : r));

/** แปลงเมนูให้อยู่ในรูปเดียวกัน (Firestore เก็บ array ซ้อน array ไม่ได้ จึงใช้ object) */
export function normalizeDish(d) {
  return {
    published: true,
    photoUrl: null,
    photoCredit: "",
    note: "",
    desc: "",
    ...d,
    ingredients: toRows(d.ingredients),
    seasonings: toRows(d.seasonings),
    steps: d.steps ?? [],
  };
}

export const SEED = SEED_DISHES.map(normalizeDish);

export function readDemoDishes() {
  try {
    const saved = JSON.parse(localStorage.getItem(DEMO_KEY));
    return Array.isArray(saved) ? saved.map(normalizeDish) : SEED;
  } catch {
    return SEED;
  }
}

export function writeDemoDishes(dishes) {
  localStorage.setItem(DEMO_KEY, JSON.stringify(dishes));
}

/** เมนูที่เผยแพร่แล้ว สำหรับหน้าอาหาร */
export async function listPublishedDishes() {
  if (!isFirebaseConfigured) return readDemoDishes().filter((d) => d.published);
  const snap = await getDocs(query(collection(getDb(), "dishes"), where("published", "==", true)));
  if (snap.empty) return SEED;
  return snap.docs.map((doc) => normalizeDish({ ...doc.data(), id: doc.id }));
}

// ---------- สำหรับแอดมิน ----------

/** เมนูทั้งหมด รวมฉบับร่าง · fromSeed=true แปลว่า Firestore ยังว่างและกำลังแสดงเมนูเริ่มต้น */
export async function listAllDishes() {
  if (!isFirebaseConfigured) return { dishes: readDemoDishes(), fromSeed: false };
  const snap = await getDocs(collection(getDb(), "dishes"));
  if (snap.empty) return { dishes: SEED, fromSeed: true };
  return { dishes: snap.docs.map((d) => normalizeDish({ ...d.data(), id: d.id })), fromSeed: false };
}

/** นำเมนูเริ่มต้นทั้งหมดเข้า Firestore (ครั้งแรกครั้งเดียว) */
export async function importSeedDishes() {
  const db = getDb();
  // แบ่งเป็นชุดละ 10 เพราะกฎความปลอดภัยเช็กสิทธิ์แอดมินทุกรายการ (จำกัด 20 ครั้งต่อคำขอ)
  for (let i = 0; i < SEED.length; i += 10) {
    const batch = writeBatch(db);
    for (const d of SEED.slice(i, i + 10)) batch.set(doc(db, "dishes", d.id), { ...d, updatedAt: serverTimestamp() });
    await batch.commit();
  }
}

export async function saveDish(dish) {
  const clean = normalizeDish(dish);
  if (!isFirebaseConfigured) {
    const list = readDemoDishes();
    const i = list.findIndex((d) => d.id === clean.id);
    if (i >= 0) list[i] = clean;
    else list.unshift(clean);
    writeDemoDishes(list);
    return clean;
  }
  const { id, ...data } = clean;
  await setDoc(doc(getDb(), "dishes", id), { ...data, updatedAt: serverTimestamp() });
  return clean;
}

export async function removeDish(id) {
  if (!isFirebaseConfigured) {
    writeDemoDishes(readDemoDishes().filter((d) => d.id !== id));
    return;
  }
  await deleteDoc(doc(getDb(), "dishes", id));
}

export function newDishId() {
  return `dish-${Date.now().toString(36)}`;
}

/** ย่อรูปในเบราว์เซอร์ก่อนอัปโหลด (ด้านยาวสุด maxSide px, JPEG) */
export async function resizeImage(file, maxSide) {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, maxSide / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext("2d").drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  return new Promise((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.85));
}

/** อัปโหลดรูปเมนู คืน URL ของรูป · โหมดทดลองเก็บเป็น data URL ใน localStorage */
export async function uploadDishPhoto(file, dishId) {
  if (!isFirebaseConfigured) {
    const blob = await resizeImage(file, 800);
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = reject;
      reader.readAsDataURL(blob);
    });
  }
  const blob = await resizeImage(file, 1200);
  const storageRef = ref(getStorage(getFirebaseApp()), `dishes/${dishId}/${Date.now()}.jpg`);
  await uploadBytes(storageRef, blob, { contentType: "image/jpeg" });
  return getDownloadURL(storageRef);
}
