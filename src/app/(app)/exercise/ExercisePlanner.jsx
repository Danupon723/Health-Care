"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { AREAS, EXERCISES, LEVELS } from "@/data/exercises";
import { buildCourse } from "@/lib/course";
import { useAuth } from "@/lib/auth";
import { addEntry, listEntries } from "@/lib/userData";
import { PoseFigure } from "@/components/PoseFigure";
import {
  IconCheck,
  IconClock,
  IconFlame,
  IconPlay,
  IconTrophy,
} from "@/components/Icons";
import { CourseTimer } from "./CourseTimer";

const AREA_IDS = AREAS.map((a) => a.id);

export function ExercisePlanner() {
  const params = useSearchParams();
  const { user } = useAuth();
  const initialAreas = (params.get("areas") ?? "")
    .split(",")
    .filter((a) => AREA_IDS.includes(a));
  const [areas, setAreas] = useState(
    initialAreas.length ? initialAreas : ["belly", "waist"],
  );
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
      .then(
        (items) =>
          active &&
          setStats({
            count: items.length,
            minutes: items.reduce((s, w) => s + (w.minutes || 0), 0),
          }),
      )
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [canSave, user]);

  function toggleArea(id) {
    setAreas((cur) =>
      cur.includes(id)
        ? cur.length > 1
          ? cur.filter((a) => a !== id)
          : cur
        : [...cur, id],
    );
  }

  async function finish(c) {
    const minutes = Math.round(c.totalSec / 60);
    setRunning(null);
    setDone({
      title: c.title,
      minutes,
      moves: c.moves.length,
      rounds: c.level.rounds,
    });
    if (!canSave) return;
    try {
      await addEntry(user.uid, "workouts", {
        areas: c.areaIds,
        level: c.level.id,
        minutes,
        moves: c.moves.length,
      });
      setStats((s) => ({
        count: (s?.count ?? 0) + 1,
        minutes: (s?.minutes ?? 0) + minutes,
      }));
    } catch {
      /* บันทึกไม่สำเร็จไม่ขัดการใช้งาน */
    }
  }

  const minutes = Math.round(course.totalSec / 60);

  return (
    <div className="flex flex-col gap-6">
      {done && (
        <section
          role="status"
          className="animate-pop relative overflow-hidden rounded-[24px] bg-brand-strong p-5 text-white sm:p-7"
        >
          <Confetti />
          <span className="relative mb-2 inline-flex size-12 items-center justify-center rounded-full bg-white text-brand-strong">
            <IconTrophy size={26} />
          </span>
          <h2 className="relative font-serif text-2xl font-bold sm:text-3xl">
            เก่งมาก! จบ{done.title}แล้ว
          </h2>
          <p className="relative mt-1 text-[#d4eee0]">
            {done.moves} ท่า × {done.rounds} รอบ ประมาณ {done.minutes} นาที
            {canSave ? " บันทึกลงบัญชีแล้ว" : " (ผู้เยี่ยมชมไม่บันทึกสถิติ)"}
          </p>
          <button
            type="button"
            onClick={() => setDone(null)}
            className="relative mt-4 min-h-11 cursor-pointer rounded-full bg-white px-5 font-semibold text-brand-strong hover:bg-mint"
          >
            เยี่ยม ปิดข้อความนี้
          </button>
        </section>
      )}

      <section className="flex flex-col gap-5 rounded-[24px] border border-mint-line bg-white p-5 sm:p-7">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <StepTitle n={1}>
            เลือกส่วนที่อยากกระชับ{" "}
            <span className="text-base font-normal text-muted">
              (เลือกได้หลายส่วน)
            </span>
          </StepTitle>
          {canSave && stats && (
            <div className="flex gap-2 text-[15px]">
              <span className="flex items-center gap-1.5 rounded-full bg-mint px-3 py-1.5">
                <IconFlame size={18} className="text-accent" />
                <b>{stats.count}</b> ครั้ง
              </span>
              <span className="flex items-center gap-1.5 rounded-full bg-mint px-3 py-1.5">
                <IconClock size={18} className="text-brand-strong" />
                <b>{stats.minutes}</b> นาที
              </span>
            </div>
          )}
        </div>
        <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-[repeat(auto-fill,minmax(120px,1fr))] sm:gap-3">
          {AREAS.map((a) => {
            const active = areas.includes(a.id);
            return (
              <button
                key={a.id}
                type="button"
                aria-pressed={active}
                onClick={() => toggleArea(a.id)}
                className={`lift cursor-pointer overflow-hidden rounded-2xl border-2 text-left ${active ? "border-brand-strong" : "border-mint-line"}`}
              >
                <PoseFigure id={a.icon} still />
                <span
                  className={`flex items-center justify-between px-3 py-2 font-semibold ${active ? "bg-brand-strong text-white" : "bg-white"}`}
                >
                  {a.name}
                  {active && <IconCheck size={18} className="animate-pop" />}
                </span>
              </button>
            );
          })}
        </div>

        <StepTitle n={2}>เลือกระดับ</StepTitle>
        <div className="grid gap-3 sm:grid-cols-3">
          {LEVELS.map((l, li) => (
            <button
              key={l.id}
              type="button"
              aria-pressed={levelId === l.id}
              onClick={() => setLevelId(l.id)}
              className={`flex min-h-16 cursor-pointer flex-col items-start justify-center rounded-2xl border-2 px-4 py-2.5 text-left ${
                levelId === l.id
                  ? "border-brand-strong bg-mint"
                  : "border-mint-line hover:border-brand-soft"
              }`}
            >
              <span className="flex w-full items-center justify-between">
                <b className="text-lg">{l.name}</b>
                <span aria-hidden="true" className="flex items-end gap-0.5">
                  {[0, 1, 2].map((k) => (
                    <span
                      key={k}
                      className={`w-1.5 rounded-full ${k <= li ? "bg-accent" : "bg-mint-line"}`}
                      style={{ height: 8 + k * 5 }}
                    />
                  ))}
                </span>
              </span>
              <span className="text-sm text-muted">
                ออกแรง {l.work} วิ · พัก {l.rest} วิ · {l.rounds} รอบ
              </span>
            </button>
          ))}
        </div>

        <div className="relative flex flex-wrap items-center justify-between gap-4 overflow-hidden rounded-[20px] bg-ink px-5 py-5 text-white">
          <span
            aria-hidden="true"
            className="absolute -top-10 -right-6 size-32 rounded-full bg-white/5"
          />
          <div>
            <div className="font-serif text-xl font-bold sm:text-2xl">
              {course.title}
            </div>
            <div className="mt-1.5 flex flex-wrap gap-2 text-sm text-[#e2e8f0]">
              <span className="flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1">
                <IconClock size={16} /> ~{minutes} นาที
              </span>
              <span className="rounded-full bg-white/10 px-3 py-1">
                วอร์มอัพ 2 ท่า
              </span>
              <span className="rounded-full bg-white/10 px-3 py-1">
                {course.moves.length} ท่าหลัก × {course.level.rounds} รอบ
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              setDone(null);
              setRunning(course);
            }}
            className="relative flex min-h-[56px] cursor-pointer items-center gap-2.5 rounded-full bg-accent px-8 font-serif text-lg font-bold text-black hover:bg-[#fb923c]"
          >
            <IconPlay size={22} />
            เริ่มคอร์ส
          </button>
        </div>
        <p className="text-[15px] text-muted">
          ท่าเฉพาะส่วนช่วยกระชับกล้ามเนื้อ
          ส่วนไขมันจะลดทั้งตัวเมื่อคุมอาหารคู่กับคาร์ดิโอ แนะนำ 3–5
          วันต่อสัปดาห์{" "}
          {!canSave && (
            <>
              ·{" "}
              <Link
                href="/login"
                className="font-semibold text-brand-strong underline"
              >
                สมัครสมาชิก
              </Link>{" "}
              เพื่อบันทึกสถิติ
            </>
          )}
        </p>
      </section>

      <section>
        <h2 className="mb-3 font-serif text-xl font-bold">
          ท่าในคอร์สนี้{" "}
          <span className="text-base font-normal text-muted">
            · สีส้มบนภาพคือกล้ามเนื้อที่ใช้
          </span>
        </h2>
        <div className="grid grid-cols-[repeat(auto-fill,minmax(240px,1fr))] gap-4">
          {course.moves.map((id, i) => (
            <article
              key={id}
              style={{ animationDelay: `${i * 40}ms` }}
              className="lift animate-rise relative overflow-hidden rounded-[20px] border border-mint-line bg-white"
            >
              <span className="absolute top-3 left-3 z-10 flex size-8 items-center justify-center rounded-full bg-white font-bold text-brand-strong ring-1 ring-mint-line">
                {i + 1}
              </span>
              <PoseFigure id={id} />
              <div className="p-4">
                <div className="flex items-baseline justify-between gap-2">
                  <b className="font-serif text-lg">{EXERCISES[id].name}</b>
                  <span className="shrink-0 rounded-full bg-mint px-2.5 text-sm">
                    {course.level.work} วิ
                  </span>
                </div>
                <p className="mt-1 text-[15px] text-muted">
                  {EXERCISES[id].cue}
                </p>
              </div>
            </article>
          ))}
        </div>
      </section>

      {running && (
        <CourseTimer
          course={running}
          onFinish={() => finish(running)}
          onClose={() => setRunning(null)}
        />
      )}
    </div>
  );
}

function StepTitle({ n, children }) {
  return (
    <h2 className="flex items-center gap-3 font-serif text-xl font-bold">
      <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-brand-strong font-sans text-base text-white">
        {n}
      </span>
      <span>{children}</span>
    </h2>
  );
}

/** ลูกกลมสีกระจายตอนจบคอร์ส (ตกแต่ง) */
function Confetti() {
  const dots = [
    [8, 20, "#fbbf24", 10],
    [22, 70, "#fb923c", 7],
    [40, 15, "#a7f3d0", 12],
    [62, 80, "#fde68a", 8],
    [78, 25, "#f9a8d4", 10],
    [90, 65, "#6ee7b7", 14],
    [95, 10, "#fb923c", 6],
  ];
  return (
    <span aria-hidden="true" className="pointer-events-none absolute inset-0">
      {dots.map(([x, y, c, r], i) => (
        <span
          key={i}
          className="animate-pop absolute rounded-full"
          style={{
            left: `${x}%`,
            top: `${y}%`,
            width: r * 2,
            height: r * 2,
            background: c,
            animationDelay: `${i * 60}ms`,
            opacity: 0.85,
          }}
        />
      ))}
    </span>
  );
}
