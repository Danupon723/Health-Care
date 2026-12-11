"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { EXERCISES } from "@/data/exercises";
import { exerciseName } from "@/lib/course";
import { PoseFigure } from "@/components/PoseFigure";

const KIND = {
  prep: { label: "เตรียมตัว", color: "#475569", bg: "#e2e8f0" },
  warmup: { label: "วอร์มอัพ", color: "#0891b2", bg: "#cffafe" },
  work: { label: "ออกแรง", color: "#EA580C", bg: "#ffedd5" },
  rest: { label: "พัก", color: "#047857", bg: "#d1fae5" },
};

function useBeep() {
  const ctxRef = useRef(null);
  return useCallback((high = false) => {
    try {
      ctxRef.current ??= new (window.AudioContext || window.webkitAudioContext)();
      const ctx = ctxRef.current;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.frequency.value = high ? 1320 : 880;
      gain.gain.setValueAtTime(0.25, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + (high ? 0.45 : 0.18));
      osc.connect(gain).connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.5);
    } catch {
      /* เบราว์เซอร์ที่ไม่รองรับเสียง */
    }
  }, []);
}

function Ring({ remaining, total, color }) {
  const r = 70;
  const c = 2 * Math.PI * r;
  const secs = Math.ceil(remaining / 1000);
  return (
    <svg role="img" aria-label={`เหลือ ${secs} วินาที`} viewBox="0 0 160 160" className="size-44 sm:size-52">
      <circle cx="80" cy="80" r={r} fill="none" stroke="#e2e8f0" strokeWidth="12" />
      <circle
        cx="80"
        cy="80"
        r={r}
        fill="none"
        stroke={color}
        strokeWidth="12"
        strokeLinecap="round"
        strokeDasharray={c}
        strokeDashoffset={c * (1 - remaining / (total * 1000))}
        transform="rotate(-90 80 80)"
      />
      <text x="80" y="94" textAnchor="middle" fontSize="44" fontWeight="700" fill="#0F172A" fontFamily="var(--font-lora), serif">
        {secs}
      </text>
    </svg>
  );
}

export function CourseTimer({ course, onFinish, onClose }) {
  const dialogRef = useRef(null);
  const beep = useBeep();
  const [index, setIndex] = useState(0);
  const [remaining, setRemaining] = useState(course.phases[0].sec * 1000);
  const [running, setRunning] = useState(true);
  const endAtRef = useRef(0);
  const lastBeepRef = useRef(null);
  const phase = course.phases[index];

  useEffect(() => {
    endAtRef.current = Date.now() + course.phases[0].sec * 1000;
    dialogRef.current?.showModal();
  }, [course]);

  // ขอให้หน้าจอไม่ดับระหว่างจับเวลา (ถ้าเบราว์เซอร์รองรับ)
  useEffect(() => {
    if (!running || !navigator.wakeLock) return undefined;
    let lock;
    navigator.wakeLock.request("screen").then((l) => (lock = l)).catch(() => {});
    return () => lock?.release().catch(() => {});
  }, [running]);

  const goTo = useCallback(
    (i) => {
      if (i >= course.phases.length) {
        setRunning(false);
        beep(true);
        onFinish();
        return;
      }
      const next = Math.max(0, i);
      setIndex(next);
      const ms = course.phases[next].sec * 1000;
      setRemaining(ms);
      endAtRef.current = Date.now() + ms;
      lastBeepRef.current = null;
    },
    [course.phases, beep, onFinish],
  );

  useEffect(() => {
    if (!running) return undefined;
    const id = setInterval(() => {
      const left = endAtRef.current - Date.now();
      const secs = Math.ceil(left / 1000);
      if (secs <= 3 && secs >= 1 && lastBeepRef.current !== secs) {
        lastBeepRef.current = secs;
        beep(false);
      }
      if (left <= 0) {
        beep(true);
        goTo(index + 1);
      } else {
        setRemaining(left);
      }
    }, 200);
    return () => clearInterval(id);
  }, [running, index, goTo, beep]);

  function togglePause() {
    if (running) {
      setRemaining(endAtRef.current - Date.now());
      setRunning(false);
    } else {
      endAtRef.current = Date.now() + remaining;
      setRunning(true);
    }
  }

  function back() {
    const elapsed = phase.sec * 1000 - remaining;
    goTo(elapsed > 2000 ? index : index - 1);
  }

  const elapsedTotal = course.phases.slice(0, index).reduce((s, p) => s + p.sec, 0) + (phase.sec - remaining / 1000);
  const progress = Math.min(100, Math.round((elapsedTotal / course.totalSec) * 100));
  const kind = KIND[phase.kind];
  const ex = EXERCISES[phase.exId];
  const nextWork = course.phases.slice(index + 1).find((p) => p.kind === "work" || p.kind === "warmup");
  const nextRest = course.phases[index + 1]?.kind === "rest" ? course.phases[index + 1].sec : 0;
  const showName = phase.kind === "rest" || phase.kind === "prep" ? `ต่อไป: ${ex.name}` : ex.name;

  return (
    <dialog
      ref={dialogRef}
      aria-label="นาฬิกาจับเวลาคอร์ส"
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      className="dialog-pop m-auto max-h-[96dvh] w-[min(1100px,96vw)] overflow-y-auto rounded-[24px] bg-white p-0 text-ink backdrop:bg-ink/70 backdrop:backdrop-blur-sm"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-mint-line px-5 py-4 sm:px-7">
        <div>
          <div className="font-serif text-lg font-bold">
            {course.title} · {phase.round ? `รอบ ${phase.round} จาก ${course.level.rounds}` : "วอร์มอัพ"}
          </div>
          <div className="text-sm text-muted">
            ท่าที่ {phase.slot + 1} จาก {course.list.length}
          </div>
        </div>
        <button type="button" onClick={onClose} className="min-h-11 cursor-pointer rounded-xl border border-line px-4 font-semibold hover:bg-mint">
          จบ / ปิด
        </button>
      </div>
      <div role="progressbar" aria-label="ความคืบหน้าของคอร์ส" aria-valuenow={progress} aria-valuemin={0} aria-valuemax={100} className="h-2 bg-mint">
        <div className="h-full bg-brand-soft" style={{ width: `${progress}%` }} />
      </div>

      <div className="flex flex-wrap gap-6 p-5 sm:p-7">
        <div className="flex flex-[2_1_520px] flex-col gap-5">
          <div className="flex flex-wrap items-center gap-6">
            <div className="flex-[1_1_240px] overflow-hidden rounded-2xl">
              <PoseFigure id={phase.exId} still={!running || phase.kind !== "work" && phase.kind !== "warmup"} />
            </div>
            <div className="flex flex-[1_1_220px] flex-col items-center gap-2 text-center">
              <span className="rounded-full px-4 py-1 font-semibold" style={{ background: kind.bg, color: kind.color }}>
                {kind.label}
              </span>
              <Ring remaining={remaining} total={phase.sec} color={kind.color} />
              <h2 className="font-serif text-3xl font-bold">{showName}</h2>
              <p className="text-muted">{ex.cue}</p>
              <p className="text-sm text-amber-800">ข้อควรระวัง: {ex.caution}</p>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
            <Control onClick={back}>ย้อน</Control>
            <Control onClick={togglePause} primary>
              {running ? "หยุดชั่วคราว" : "เล่นต่อ"}
            </Control>
            <Control onClick={() => goTo(index + 1)}>ข้าม</Control>
            <Control
              onClick={() => {
                goTo(0);
                setRunning(true);
              }}
            >
              เริ่มใหม่
            </Control>
          </div>
          <p className="text-sm text-muted">มีเสียงบี๊บเตือนตอน 3, 2, 1 วินาทีสุดท้ายของทุกช่วง</p>
        </div>

        <aside className="flex-[1_1_240px] rounded-2xl bg-mint p-4">
          {nextWork && (
            <>
              <div className="text-sm text-muted">ถัดไป{nextRest ? ` (พัก ${nextRest} วิ ก่อน)` : ""}</div>
              <div className="mb-3 font-serif text-xl font-bold">{exerciseName(nextWork.exId)}</div>
            </>
          )}
          <ol className="space-y-1">
            {course.list.map((id, i) => (
              <li
                key={`${id}-${i}`}
                aria-current={i === phase.slot ? "step" : undefined}
                className={`flex items-center gap-2.5 rounded-lg px-2 py-1.5 ${i === phase.slot ? "bg-white font-semibold" : ""}`}
              >
                <span className={`flex size-6 shrink-0 items-center justify-center rounded-full text-xs ${i === phase.slot ? "bg-accent text-black" : "bg-white text-muted"}`}>
                  {i + 1}
                </span>
                {i < 2 ? `วอร์มอัพ: ${exerciseName(id)}` : exerciseName(id)}
              </li>
            ))}
          </ol>
        </aside>
      </div>
    </dialog>
  );
}

function Control({ children, primary, ...props }) {
  return (
    <button
      type="button"
      className={`min-h-12 cursor-pointer rounded-[14px] font-semibold ${
        primary ? "bg-brand-strong text-white hover:bg-brand-deep" : "border-[1.5px] border-brand-strong text-brand-strong hover:bg-mint"
      }`}
      {...props}
    >
      {children}
    </button>
  );
}
