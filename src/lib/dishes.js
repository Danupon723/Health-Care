// แหล่งข้อมูลเมนูอาหาร
// Firebase: คอลเลกชัน dishes (ถ้ายังว่าง ใช้เมนูเริ่มต้น) · โหมดทดลอง: เมนูเริ่มต้น + ที่แอดมินแก้ไว้ใน localStorage
import { collection, getDocs, query, where } from "firebase/firestore";
import { getDb, isFirebaseConfigured } from "./firebase";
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
