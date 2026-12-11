// เกณฑ์ BMI สำหรับคนเอเชีย (กก./ม²)
export const BMI_LEVELS = [
  { key: "under", max: 18.5, label: "น้ำหนักน้อย / ผอม", range: "ต่ำกว่า 18.5", color: "#4aa3df", chipBg: "#dbeefb", chipText: "#0b4a75" },
  { key: "normal", max: 23, label: "ปกติ", range: "18.5–22.9", color: "#2bb673", chipBg: "#d6f5e3", chipText: "#065f46" },
  { key: "over", max: 25, label: "น้ำหนักเกิน (ท้วม)", range: "23–24.9", color: "#f5c242", chipBg: "#fff1c2", chipText: "#6b4e00" },
  { key: "obese1", max: 30, label: "โรคอ้วนระดับ 1", range: "25–29.9", color: "#f28c38", chipBg: "#ffe4cc", chipText: "#7a3300" },
  { key: "obese2", max: Infinity, label: "โรคอ้วนระดับ 2", range: "30 ขึ้นไป", color: "#e5484d", chipBg: "#fde0e0", chipText: "#7f1d1d" },
];

export const ACTIVITY_LEVELS = [
  { factor: 1.2, label: "นั่งทำงาน ไม่ค่อยออกกำลังกาย" },
  { factor: 1.375, label: "ออกกำลังกายเบาๆ 1–3 วัน/สัปดาห์" },
  { factor: 1.55, label: "ปานกลาง 3–5 วัน/สัปดาห์" },
  { factor: 1.725, label: "หนัก 6–7 วัน/สัปดาห์" },
  { factor: 1.9, label: "หนักมาก / ใช้แรงงาน" },
];

export const NORMAL_MIN = 18.5;
export const NORMAL_MAX = 22.9;

const round1 = (n) => Math.round(n * 10) / 10;

export function bmiLevel(bmi) {
  return BMI_LEVELS.find((l) => bmi < l.max);
}

function isValid({ age, weight, height }) {
  return age >= 10 && age <= 100 && weight >= 20 && weight <= 300 && height >= 100 && height <= 250;
}

/**
 * คำนวณผลทั้งหมดจากข้อมูลที่กรอก คืนค่า null ถ้าข้อมูลยังไม่ครบหรือไม่สมเหตุสมผล
 * BMR ใช้สูตร Mifflin-St Jeor
 */
export function calculate({ sex, age, weight, height, waist, activity }) {
  const input = { age: Number(age), weight: Number(weight), height: Number(height) };
  if (!isValid(input)) return null;
  const m = input.height / 100;
  const bmi = input.weight / (m * m);
  const level = bmiLevel(bmi);
  const idealMin = round1(NORMAL_MIN * m * m);
  const idealMax = round1(NORMAL_MAX * m * m);
  const bmr = 10 * input.weight + 6.25 * input.height - 5 * input.age + (sex === "male" ? 5 : -161);
  const tdee = bmr * (ACTIVITY_LEVELS[activity]?.factor ?? 1.2);
  const floor = sex === "male" ? 1500 : 1200;
  const loseCalories = Math.max(floor, tdee - 500);
  const waistNum = Number(waist);
  const whtr = waistNum >= 40 && waistNum <= 200 ? Math.round((waistNum / input.height) * 100) / 100 : null;

  return {
    bmi: round1(bmi),
    level,
    idealMin,
    idealMax,
    bmr: Math.round(bmr),
    tdee: Math.round(tdee / 10) * 10,
    loseCalories: Math.round(loseCalories / 10) * 10,
    whtr,
    whtrOk: whtr === null ? null : whtr < 0.5,
    advice: adviceFor(level.key, input.weight, idealMin, idealMax),
  };
}

function adviceFor(key, weight, idealMin, idealMax) {
  const toLose = round1(weight - idealMax);
  const toGain = round1(idealMin - weight);
  switch (key) {
    case "under":
      return `ต่ำกว่าเกณฑ์ เพิ่มอีกราว ${toGain} กก. จะอยู่ช่วงปกติ กินให้ครบ 5 หมู่ เพิ่มโปรตีน และออกกำลังกายแบบเวทเพื่อสร้างกล้ามเนื้อ`;
    case "normal":
      return "อยู่ในเกณฑ์ปกติ รักษาไว้ด้วยการกินอาหารหลากหลาย และออกกำลังกาย 3–5 วันต่อสัปดาห์";
    case "over":
      return `เกินเกณฑ์ปกติเล็กน้อย ลดอีกราว ${toLose} กก. จะกลับมาอยู่ช่วงปกติ ลองคุมอาหารคู่กับออกกำลังกาย 3–5 วันต่อสัปดาห์`;
    default:
      return `ควรลดน้ำหนักราว ${toLose} กก. เพื่อกลับมาอยู่ช่วงปกติ ค่อยๆ ลดสัปดาห์ละ 0.5–1 กก. และควรปรึกษาแพทย์ถ้ามีโรคประจำตัว`;
  }
}

/** มุมของเข็มบนหน้าปัดครึ่งวงกลม: BMI 15 = ซ้ายสุด (180°), 35 = ขวาสุด (0°) */
export function gaugeAngle(bmi) {
  const clamped = Math.min(35, Math.max(15, bmi));
  return 180 - ((clamped - 15) / 20) * 180;
}
