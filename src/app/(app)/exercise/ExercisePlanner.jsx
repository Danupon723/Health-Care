"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { AREAS, EXERCISES, LEVELS } from "@/data/exercises";
import { buildCourse } from "@/lib/course";
import { useAuth } from "@/lib/auth";
import { addEntry, listEntries } from "@/lib/userData";
import { PoseFigure } from "@/components/PoseFigure";
import { CourseTimer } from "./CourseTimer";

const AREA_IDS = AREAS.map((a) => a.id);

export function ExercisePlanner() {
  const params = useSearchParams();
  const { user } = useAuth();
  const initialAreas = (params.get("areas") ?? "").split(",").filter((a) => AREA_IDS.includes(a));
  const [areas, setAreas] = useState(initialAreas.length ? initialAreas : ["belly", "waist"]);
  const [levelId, setLevelId] = useState("medium");
  const [running, setRunning] = useState(null); // course ที่กำลังเล่น
  const [done, setDone] = useState(null);
  const [stats, setStats] = useState(null);
  const course = useMemo(() => buildCourse(areas, levelId), [areas, levelId]);
  const canSave = user && !user.isGuest;

  useEffect(() => {
    if (!canSave) return undefined;
    let active = true;
    listEntries(user.uid, "workouts", 500)
      .then((items) => active && setStats({ count: items.length, minutes: items.reduce((s, w) => s + (w.minutes || 0), 0) }))
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [canSave, user]);

  function toggleArea(id) {
    setAreas((cur) => (cur.includes(id) ? (cur.length > 1 ? cur.filter((a) => a !== id) : cur) : [...cur, id]));
  }

  async function finish(c) {
    const minutes = Math.round(c.totalSec / 60);
    setRunning(null);
    setDone({ title: c.title, minutes, moves: c.moves.length, rounds: c.level.rounds });
    if (!canSave) return;
    try {
      await addEntry(user.uid, "workouts", { areas: c.areaIds, level: c.level.id, minutes, moves: c.moves.length });
      setStats((s) => ({ count: (s?.count ?? 0) + 1, minutes: (s?.minutes ?? 0) + minutes }));
    } catch {
      /* บันทึกไม่สำเร็จไม่ขัดการใช้งาน */
    }
  }

  const minutes = Math.round(course.totalSec / 60);

  return (
    <div className="flex flex-col gap-6">
      {done && (
        <section role="status" className="rounded-[22px] border-2 border-brand-soft bg-white p-5 sm:p-7">
          <h2 className="font-serif text-2xl font-bold">เก่งมาก! จบ{done.title}แล้ว</h2>
          <p className="mt-1 text-muted">
            {done.moves} ท่า × {done.rounds} รอบ ประมาณ {done.minutes} นาที
            {canSave ? " บันทึกลงบัญชีแล้ว" : " (ผู้เยี่ยมชมไม่บันทึกสถิติ)"}
          </p>
          <button type="button" onClick={() => setDone(null)} className="mt-3 cursor-pointer font-semibold text-brand-strong underline">
            ปิด
          </button>
        </section>
      )}

      <section className="flex flex-col gap-5 rounded-[22px] border border-mint-line bg-white p-5 sm:p-7">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="font-serif text-xl font-bold">1. เลือกส่วนที่อยากกระชับ (เลือกได้หลายส่วน)</h2>
          {canSave && stats && (
            <span className="text-[15px] text-muted">
              ออกกำลังกายไปแล้ว <b className="text-ink">{stats.count}</b> ครั้ง รวม <b className="text-ink">{stats.minutes}</b> นาที
            </span>
          )}
        </div>
        <div className="grid grid-cols-[repeat(auto-fill,minmax(120px,1fr))] gap-3">
          {AREAS.map((a) => {
            const active = areas.includes(a.id);
            return (
              <button
                key={a.id}
                type="button"
                aria-pressed={active}
                onClick={() => toggleArea(a.id)}
                className={`cursor-pointer overflow-hidden rounded-2xl border-2 text-left ${active ? "border-brand-strong" : "border-mint-line hover:border-brand-soft"}`}
              >
                <PoseFigure id={a.icon} still />
                <span className={`flex items-center justify-between px-3 py-2 font-semibold ${active ? "bg-brand-strong text-white" : "bg-white"}`}>
                  {a.name}
                  {active && (
                    <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round">
                      <path d="M5 12l5 5L20 7" />
                    </svg>
                  )}
                </span>
              </button>
            );
          })}
        </div>

        <h2 className="font-serif text-xl font-bold">2. เลือกระดับ</h2>
        <div className="grid gap-3 sm:grid-cols-3">
          {LEVELS.map((l) => (
            <button
              key={l.id}
              type="button"
              aria-pressed={levelId === l.id}
              onClick={() => setLevelId(l.id)}
              className={`flex min-h-16 cursor-pointer flex-col items-start justify-center rounded-2xl border-2 px-4 py-2 text-left ${
                levelId === l.id ? "border-brand-strong bg-mint" : "border-mint-line hover:border-brand-soft"
              }`}
            >
              <b className="text-lg">{l.name}</b>
              <span className="text-sm text-muted">
                ออกแรง {l.work} วิ · พัก {l.rest} วิ · {l.rounds} รอบ
              </span>
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-ink px-5 py-4 text-white">
          <div>
            <div className="font-serif text-xl font-bold">
              {course.title} · ประมาณ {minutes} นาที
            </div>
            <div className="text-[#cbd5e1]">
              วอร์มอัพ 2 ท่า + {course.moves.length} ท่าหลัก × {course.level.rounds} รอบ
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              setDone(null);
              setRunning(course);
            }}
            className="min-h-[52px] cursor-pointer rounded-[14px] bg-accent px-8 font-serif text-lg font-bold text-black hover:bg-[#fb923c]"
          >
            เริ่มคอร์ส
          </button>
        </div>
        <p className="text-[15px] text-muted">
          ท่าเฉพาะส่วนช่วยกระชับกล้ามเนื้อ ส่วนไขมันจะลดทั้งตัวเมื่อคุมอาหารคู่กับคาร์ดิโอ แนะนำ 3–5 วันต่อสัปดาห์{" "}
          {!canSave && (
            <>
              ·{" "}
              <Link href="/login" className="font-semibold text-brand-strong underline">
                สมัครสมาชิก
              </Link>{" "}
              เพื่อบันทึกสถิติ
            </>
          )}
        </p>
      </section>

      <section>
        <h2 className="mb-3 font-serif text-xl font-bold">
          ท่าในคอร์สนี้ <span className="text-base font-normal text-muted">สีส้มบนภาพคือกล้ามเนื้อที่ใช้</span>
        </h2>
        <div className="grid grid-cols-[repeat(auto-fill,minmax(240px,1fr))] gap-4">
          {course.moves.map((id, i) => (
            <article key={id} className="overflow-hidden rounded-[18px] border border-mint-line bg-white">
              <PoseFigure id={id} />
              <div className="p-4">
                <div className="flex items-baseline justify-between gap-2">
                  <b className="font-serif text-lg">
                    {i + 1}. {EXERCISES[id].name}
                  </b>
                  <span className="shrink-0 rounded-full bg-mint px-2.5 text-sm">{course.level.work} วิ</span>
                </div>
                <p className="mt-1 text-[15px] text-muted">{EXERCISES[id].cue}</p>
              </div>
            </article>
          ))}
        </div>
      </section>

      {running && <CourseTimer course={running} onFinish={() => finish(running)} onClose={() => setRunning(null)} />}
    </div>
  );
}
