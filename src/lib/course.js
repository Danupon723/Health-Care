import { AREAS, EXERCISES, LEVELS, PREP_SEC, WARMUP, WARMUP_SEC } from "@/data/exercises";

const AREA_BY_ID = Object.fromEntries(AREAS.map((a) => [a.id, a]));

/** เลือกท่าจากแต่ละส่วนสลับกัน ไม่ซ้ำ (1 ส่วน = ทุกท่าของส่วนนั้น, หลายส่วน = สูงสุด 8 ท่า) */
export function pickMoves(areaIds) {
  const lists = areaIds.map((id) => AREA_BY_ID[id]?.moves ?? []).filter((l) => l.length);
  const cap = lists.length === 1 ? lists[0].length : 8;
  const picked = [];
  for (let i = 0; picked.length < cap && lists.some((l) => i < l.length); i++) {
    for (const list of lists) {
      const id = list[i];
      if (id && !picked.includes(id) && picked.length < cap) picked.push(id);
    }
  }
  return picked;
}

export function courseTitle(areaIds) {
  const names = areaIds.map((id) => AREA_BY_ID[id]?.name).filter(Boolean);
  if (names.length === 0) return "คอร์ส";
  if (names.length === 1) return `คอร์ส${names[0]}`;
  return `คอร์ส${names.slice(0, -1).join(" ")}และ${names.at(-1)}`;
}

/**
 * สร้างลำดับช่วงเวลาทั้งคอร์ส: เตรียม 5 วิ → วอร์มอัพ 2 ท่า → (ท่าหลัก ออกแรง/พัก) × จำนวนรอบ
 * slot = ลำดับท่าในรายการ (วอร์มอัพ 0–1 แล้วตามด้วยท่าหลัก)
 */
export function buildCourse(areaIds, levelId) {
  const level = LEVELS.find((l) => l.id === levelId) ?? LEVELS[0];
  const moves = pickMoves(areaIds);
  const list = [...WARMUP, ...moves];
  const phases = [{ kind: "prep", sec: PREP_SEC, exId: WARMUP[0], slot: 0, round: 0 }];
  WARMUP.forEach((exId, i) => phases.push({ kind: "warmup", sec: WARMUP_SEC, exId, slot: i, round: 0 }));
  if (moves.length) phases.push({ kind: "rest", sec: level.rest, exId: moves[0], slot: WARMUP.length, round: 1 });
  for (let r = 1; r <= level.rounds; r++) {
    moves.forEach((exId, i) => {
      phases.push({ kind: "work", sec: level.work, exId, slot: WARMUP.length + i, round: r });
      const isLast = r === level.rounds && i === moves.length - 1;
      if (!isLast) {
        const next = moves[(i + 1) % moves.length];
        const nextSlot = WARMUP.length + ((i + 1) % moves.length);
        phases.push({ kind: "rest", sec: level.rest, exId: next, slot: nextSlot, round: i + 1 === moves.length ? r + 1 : r });
      }
    });
  }
  const totalSec = phases.reduce((s, p) => s + p.sec, 0);
  return { title: courseTitle(areaIds), level, moves, list, phases, totalSec, areaIds };
}

export const exerciseName = (id) => EXERCISES[id]?.name ?? id;
