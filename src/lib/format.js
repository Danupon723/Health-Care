const FRACTIONS = { 0.125: "⅛", 0.25: "¼", 0.375: "⅜", 0.5: "½", 0.625: "⅝", 0.75: "¾", 0.875: "⅞" };
const SPOON_UNITS = ["ช้อนชา", "ช้อนโต๊ะ", "ถ้วย", "ทัพพี", "ลูก", "ผล", "ลูกกลาง", "แผ่น", "หลอด", "ซีก"];

/** แสดงปริมาณ: หน่วยช้อน/ถ้วยใช้เศษส่วน (½, ¼) หน่วยอื่นปัดเป็นจำนวนเต็มหรือทศนิยม 1 ตำแหน่ง */
export function formatQty(qty, unit) {
  if (qty === null || qty === undefined || qty === "") return unit || "ตามชอบ";
  const n = Number(qty);
  if (SPOON_UNITS.includes(unit)) {
    const eighths = Math.round(n * 8) / 8;
    const whole = Math.floor(eighths);
    const frac = FRACTIONS[Math.round((eighths - whole) * 1000) / 1000] ?? "";
    const text = whole === 0 ? frac || "0" : `${whole}${frac}`;
    return `${text} ${unit}`;
  }
  const rounded = Number.isInteger(n) ? n : Math.round(n * 10) / 10;
  return `${rounded.toLocaleString("th-TH")} ${unit}`;
}
