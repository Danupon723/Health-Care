// โซเดียมโดยประมาณต่อ 1 ช้อนชา (มก.) ของเครื่องปรุงที่พบบ่อย ใช้ช่วยแอดมินประเมินค่าโซเดียมของเมนู
const SODIUM_PER_TSP = [
  [/ลดโซเดียม/, 200],
  [/น้ำปลา/, 450],
  [/ซีอิ๊ว|ซอสถั่วเหลือง|ซอสปรุงรส/, 350],
  [/ซอสหอยนางรม/, 160],
  [/เกลือ/, 2000],
  [/ผงปรุงรส|ซุปก้อน|ผงชูรส/, 800],
  [/กะปิ/, 450],
  [/น้ำพริก/, 250],
  [/พริกแกง/, 150],
  [/เต้าเจี้ยว/, 300],
  [/ซอสมะเขือเทศ|ซอสพริก/, 60],
];
const SUGAR = /น้ำตาล|น้ำผึ้ง|ไซรัป|นมข้น/;
const TSP_PER_UNIT = { ช้อนชา: 1, ช้อนโต๊ะ: 3, ถ้วย: 48 };

/** คืนค่า { sodium (มก.), sugarTsp } จากรายการเครื่องปรุง */
export function estimateFromSeasonings(rows) {
  let sodium = 0;
  let sugarTsp = 0;
  for (const r of rows ?? []) {
    const tsp = (Number(r.qty) || 0) * (TSP_PER_UNIT[r.unit] ?? 0);
    if (!tsp) continue;
    const hit = SODIUM_PER_TSP.find(([re]) => re.test(r.name));
    if (hit) sodium += hit[1] * tsp;
    if (SUGAR.test(r.name)) sugarTsp += tsp;
  }
  return { sodium: Math.round(sodium / 10) * 10, sugarTsp: Math.round(sugarTsp * 100) / 100 };
}
