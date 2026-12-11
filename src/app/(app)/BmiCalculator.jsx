"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useAuth } from "@/lib/auth";
import { ACTIVITY_LEVELS, BMI_LEVELS, calculate } from "@/lib/bmi";
import { addEntry, deleteEntry, formatThaiDate, listEntries } from "@/lib/userData";
import { Field } from "@/components/Field";
import { BmiGauge } from "@/components/BmiGauge";
import { Card } from "@/components/PageHero";

const EMPTY = { sex: "female", age: "", weight: "", height: "", waist: "", activity: 1 };
const fmtNum = (n) => n.toLocaleString("th-TH");

function shortcutsFor(levelKey) {
  if (levelKey === "under" || levelKey === "normal") {
    return [
      { href: "/food", label: "ดูเมนูสุขภาพ" },
      { href: "/exercise?areas=full", label: "เริ่มคอร์สทั้งตัว" },
    ];
  }
  return [
    { href: "/food?disease=weight", label: "ดูเมนูลดน้ำหนัก" },
    { href: "/exercise?areas=belly", label: "เริ่มคอร์สลดพุง" },
  ];
}

export function BmiCalculator() {
  const { user } = useAuth();
  const [form, setForm] = useState(EMPTY);
  const [history, setHistory] = useState([]);
  const [message, setMessage] = useState(null);
  const [saving, setSaving] = useState(false);
  const result = useMemo(() => calculate(form), [form]);

  useEffect(() => {
    if (!user || user.isGuest) return undefined;
    let active = true;
    listEntries(user.uid, "bmi")
      .then((items) => {
        if (!active) return;
        setHistory(items);
        const last = items[0];
        if (last) {
          const { sex, age, weight, height, waist, activity } = last;
          setForm({ sex, age: String(age), weight: String(weight), height: String(height), waist: waist ? String(waist) : "", activity });
        }
      })
      .catch(() => active && setMessage({ type: "error", text: "โหลดประวัติไม่สำเร็จ" }));
    return () => {
      active = false;
    };
  }, [user]);

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  async function onSave() {
    if (!result) return;
    setSaving(true);
    setMessage(null);
    try {
      const entry = await addEntry(user.uid, "bmi", {
        sex: form.sex,
        age: Number(form.age),
        weight: Number(form.weight),
        height: Number(form.height),
        waist: form.waist ? Number(form.waist) : null,
        activity: Number(form.activity),
        bmi: result.bmi,
      });
      setHistory((h) => [entry, ...h]);
      setMessage({ type: "info", text: "บันทึกผลแล้ว" });
    } catch {
      setMessage({ type: "error", text: "บันทึกไม่สำเร็จ ลองใหม่อีกครั้ง" });
    } finally {
      setSaving(false);
    }
  }

  async function onDelete(id) {
    try {
      await deleteEntry(user.uid, "bmi", id);
      setHistory((h) => h.filter((e) => e.id !== id));
    } catch {
      setMessage({ type: "error", text: "ลบไม่สำเร็จ ลองใหม่อีกครั้ง" });
    }
  }

  const level = result?.level;

  return (
    <>
      <div className="flex flex-wrap gap-6">
        <form onSubmit={(e) => e.preventDefault()} className="flex flex-[1_1_340px] flex-col gap-4 rounded-[22px] border border-mint-line bg-white p-5 sm:p-7">
          <h2 className="font-serif text-2xl font-bold">ข้อมูลของคุณ</h2>
          <fieldset>
            <legend className="mb-1.5 text-[15px] font-semibold">เพศ</legend>
            <div className="flex gap-2">
              {[
                ["male", "ชาย"],
                ["female", "หญิง"],
              ].map(([value, label]) => (
                <button
                  key={value}
                  type="button"
                  aria-pressed={form.sex === value}
                  onClick={() => setForm((f) => ({ ...f, sex: value }))}
                  className={`min-h-11 flex-1 cursor-pointer rounded-[10px] border-[1.5px] font-semibold ${
                    form.sex === value ? "border-brand-strong bg-brand-strong text-white" : "border-line bg-white text-ink hover:bg-mint"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </fieldset>
          <div className="grid grid-cols-2 gap-3.5">
            <Field id="age" label="อายุ" type="number" inputMode="numeric" min="10" max="100" suffix="ปี" value={form.age} onChange={set("age")} />
            <Field id="weight" label="น้ำหนัก" type="number" inputMode="decimal" min="20" max="300" step="0.1" suffix="กก." value={form.weight} onChange={set("weight")} />
            <Field id="height" label="ส่วนสูง" type="number" inputMode="decimal" min="100" max="250" suffix="ซม." value={form.height} onChange={set("height")} />
            <Field id="waist" label="รอบเอว (ไม่บังคับ)" type="number" inputMode="decimal" min="40" max="200" suffix="ซม." value={form.waist} onChange={set("waist")} />
          </div>
          <div>
            <label htmlFor="activity" className="mb-1.5 block text-[15px] font-semibold">
              กิจกรรมต่อวัน
            </label>
            <select
              id="activity"
              value={form.activity}
              onChange={(e) => setForm((f) => ({ ...f, activity: Number(e.target.value) }))}
              className="min-h-12 w-full rounded-xl border-[1.5px] border-line bg-white px-3.5 text-base"
            >
              {ACTIVITY_LEVELS.map((a, i) => (
                <option key={a.label} value={i}>
                  {a.label}
                </option>
              ))}
            </select>
          </div>
          {user?.isGuest ? (
            <p className="rounded-xl bg-mint px-3.5 py-3 text-[15px] text-muted">
              โหมดผู้เยี่ยมชมบันทึกประวัติไม่ได้{" "}
              <Link href="/login" className="font-semibold text-brand-strong underline">
                สมัครสมาชิกฟรี
              </Link>{" "}
              เพื่อเก็บผลไว้ดูย้อนหลัง
            </p>
          ) : (
            <button
              type="button"
              onClick={onSave}
              disabled={!result || saving}
              className="min-h-[52px] cursor-pointer rounded-[14px] bg-accent font-serif text-lg font-semibold text-black hover:bg-[#c2410c] disabled:cursor-not-allowed disabled:opacity-50"
            >
              บันทึกผลวันนี้
            </button>
          )}
          {message && (
            <p role={message.type === "error" ? "alert" : "status"} className={message.type === "error" ? "text-red-700" : "text-brand-deep"}>
              {message.text}
            </p>
          )}
        </form>

        <section aria-live="polite" className="flex flex-[2_1_480px] flex-col gap-5 rounded-[22px] border border-mint-line bg-white p-5 sm:p-7">
          <div className="flex flex-wrap items-center gap-6">
            <div className="flex flex-[1_1_240px] justify-center">
              <BmiGauge bmi={result?.bmi} />
            </div>
            <div className="flex-[1_1_220px]">
              <div className="text-[15px] text-muted">ค่า BMI ของคุณ</div>
              {result ? (
                <>
                  <div className="font-serif text-[84px] leading-none font-bold">{result.bmi}</div>
                  <span className="mt-2.5 inline-block rounded-full px-3.5 py-1.5 font-semibold" style={{ background: level.chipBg, color: level.chipText }}>
                    {level.label}
                  </span>
                  <p className="mt-3 text-slate-700">{result.advice}</p>
                </>
              ) : (
                <p className="mt-2 text-muted">กรอกอายุ น้ำหนัก และส่วนสูง ผลจะขึ้นทันที</p>
              )}
            </div>
          </div>

          {result && (
            <>
              <div className="grid grid-cols-[repeat(auto-fit,minmax(8.5rem,1fr))] gap-3">
                <Stat label="น้ำหนักที่เหมาะสม" value={`${result.idealMin}–${result.idealMax}`} unit="กก." />
                <Stat label="พลังงานที่ใช้ต่อวัน" value={fmtNum(result.tdee)} unit="kcal" />
                <Stat label="ถ้าอยากลดน้ำหนัก กิน" value={fmtNum(result.loseCalories)} unit="kcal/วัน" />
                <Stat
                  label="รอบเอว ÷ ส่วนสูง"
                  value={result.whtr ?? "–"}
                  unit={result.whtr === null ? "กรอกรอบเอวเพื่อดูค่านี้" : result.whtrOk ? "ดี (ต่ำกว่า 0.5)" : "ควรลดรอบเอว (0.5 ขึ้นไป)"}
                />
              </div>
              <div className="flex flex-wrap gap-3">
                {shortcutsFor(level.key).map((s, i) => (
                  <Link
                    key={s.href}
                    href={s.href}
                    className={`flex min-h-12 items-center rounded-[14px] px-5 font-semibold no-underline ${
                      i === 0 ? "bg-brand-strong text-white hover:bg-brand-deep" : "border-[1.5px] border-brand-strong text-brand-strong hover:bg-mint"
                    }`}
                  >
                    {s.label}
                  </Link>
                ))}
              </div>
            </>
          )}
        </section>
      </div>

      <div className="mt-6 flex flex-wrap gap-6">
        <Card className="flex-[1_1_340px]">
          <h2 className="mb-3 font-serif text-[22px] font-bold">เกณฑ์ BMI สำหรับคนเอเชีย</h2>
          <table className="w-full border-collapse text-left">
            <thead>
              <tr className="border-b border-mint-line text-[15px] text-muted">
                <th className="py-2 font-semibold">BMI (กก./ม²)</th>
                <th className="py-2 font-semibold">ผล</th>
              </tr>
            </thead>
            <tbody>
              {BMI_LEVELS.map((l) => (
                <tr key={l.key} className={`border-b border-mint-line last:border-0 ${level?.key === l.key ? "bg-mint font-semibold" : ""}`}>
                  <td className="py-2.5">
                    <span aria-hidden="true" className="mr-2 inline-block size-3 rounded-full align-middle" style={{ background: l.color }} />
                    {l.range}
                  </td>
                  <td className="py-2.5">{l.label}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
        <Card className="flex-[1_1_340px]">
          <h2 className="mb-3 font-serif text-[22px] font-bold">ประวัติของคุณ</h2>
          {history.length === 0 ? (
            <p className="text-muted">{user?.isGuest ? "ผู้เยี่ยมชมไม่มีประวัติ" : "ยังไม่มีประวัติ กด \"บันทึกผลวันนี้\" เพื่อเริ่มเก็บ"}</p>
          ) : (
            <ul className="divide-y divide-mint-line">
              {history.map((e) => (
                <li key={e.id} className="flex items-center gap-3 py-2.5">
                  <span className="flex-1">{formatThaiDate(e.createdAt)}</span>
                  <span className="text-muted">{e.weight.toFixed(1)} กก.</span>
                  <b className="w-24 text-right">BMI {e.bmi}</b>
                  <button
                    type="button"
                    onClick={() => onDelete(e.id)}
                    aria-label={`ลบผลวันที่ ${formatThaiDate(e.createdAt)}`}
                    className="flex size-11 cursor-pointer items-center justify-center rounded-lg text-muted hover:bg-red-50 hover:text-red-700"
                  >
                    <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                      <path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3" />
                    </svg>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </>
  );
}

function Stat({ label, value, unit }) {
  return (
    <div className="rounded-[14px] bg-mint px-4 py-3.5">
      <div className="text-sm text-muted">{label}</div>
      <div className="font-serif text-[26px] leading-tight font-semibold whitespace-nowrap">{value}</div>
      <div className="text-sm text-muted">{unit}</div>
    </div>
  );
}
