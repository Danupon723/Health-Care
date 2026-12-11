"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { DISEASES, MEALS } from "@/data/diseases";
import { listAllDishes, newDishId, saveDish, uploadDishPhoto } from "@/lib/dishes";
import { estimateFromSeasonings } from "@/lib/seasoning";
import { formatQty } from "@/lib/format";
import { AdminHero } from "@/components/AdminHero";
import { DishImage } from "@/components/DishImage";
import { PageBody } from "@/components/PageHero";

const UNITS = ["กรัม", "ช้อนชา", "ช้อนโต๊ะ", "ถ้วย", "ทัพพี", "ฟอง", "ลูก", "ผล", "แผ่น", "ต้น", "กำมือ", "เม็ด", "ตัว", "ราก", "ตามชอบ"];
const FRACTION_CHARS = { "⅛": 0.125, "¼": 0.25, "⅜": 0.375, "½": 0.5, "⅝": 0.625, "¾": 0.75, "⅞": 0.875, "⅓": 1 / 3 };
const MAX_BYTES = 5 * 1024 * 1024;

const EMPTY = {
  name: "",
  desc: "",
  meals: ["lunch"],
  kcal: "",
  sodium: "",
  sugarTsp: "",
  diseases: [],
  ingredients: [{ name: "", qty: "", unit: "กรัม" }],
  seasonings: [{ name: "", qty: "", unit: "ช้อนชา" }],
  stepsText: "",
  note: "",
  photoUrl: null,
  photoCredit: "",
  published: true,
};

/** แปลงข้อความปริมาณเป็นตัวเลข รองรับ "1/2", "½", "1½", "0.5" */
export function parseQty(text) {
  const s = String(text ?? "").trim();
  if (!s) return null;
  let total = 0;
  let rest = s;
  for (const [ch, v] of Object.entries(FRACTION_CHARS)) {
    if (rest.includes(ch)) {
      total += v;
      rest = rest.replace(ch, "");
    }
  }
  rest = rest.trim();
  if (/^\d+\s+\d+\/\d+$/.test(rest)) {
    const [w, f] = rest.split(/\s+/);
    const [a, b] = f.split("/").map(Number);
    return Number(w) + a / b + total;
  }
  if (/^\d+\/\d+$/.test(rest)) {
    const [a, b] = rest.split("/").map(Number);
    return b ? a / b + total : null;
  }
  if (rest === "") return total || null;
  const n = Number(rest);
  return Number.isFinite(n) ? n + total : null;
}

const qtyText = (q) => (q === null || q === undefined || q === "" ? "" : formatQty(q, "ช้อนชา").replace(" ช้อนชา", ""));

function toForm(dish) {
  return {
    ...EMPTY,
    ...dish,
    kcal: String(dish.kcal ?? ""),
    sodium: String(dish.sodium ?? ""),
    sugarTsp: String(dish.sugarTsp ?? ""),
    ingredients: dish.ingredients.length ? dish.ingredients.map((r) => ({ ...r, qty: qtyText(r.qty) })) : EMPTY.ingredients,
    seasonings: dish.seasonings.length ? dish.seasonings.map((r) => ({ ...r, qty: qtyText(r.qty) })) : EMPTY.seasonings,
    stepsText: dish.steps.map((s, i) => `${i + 1}. ${s}`).join("\n"),
  };
}

const cleanRows = (rows) =>
  rows.filter((r) => r.name.trim()).map((r) => ({ name: r.name.trim(), qty: r.unit === "ตามชอบ" ? null : parseQty(r.qty), unit: r.unit }));

export function DishEditor() {
  const params = useSearchParams();
  const editId = params.get("id");
  return <DishEditorForm key={editId ?? "new"} editId={editId} />;
}

function DishEditorForm({ editId }) {
  const router = useRouter();
  const [form, setForm] = useState(EMPTY);
  const [status, setStatus] = useState({ loading: Boolean(editId), fromSeed: false, notFound: false });
  const [submitted, setSubmitted] = useState(false);
  const [photoError, setPhotoError] = useState(null);
  const [message, setMessage] = useState(null);
  const [saving, setSaving] = useState(false);
  const [pendingFile, setPendingFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [dragOver, setDragOver] = useState(false);
  const fileRef = useRef(null);
  const idRef = useRef(editId);

  // หน้าเดิมอาจถูกเก็บไว้ (ไม่ unmount) ระหว่างเปลี่ยนหน้า จึงรีเซ็ตฟอร์มทุกครั้งที่เปิดหน้านี้
  useEffect(() => {
    let active = true;
    idRef.current = editId;
    listAllDishes()
      .then(({ dishes, fromSeed }) => {
        if (!active) return;
        const found = editId ? dishes.find((d) => d.id === editId) : null;
        setForm(found ? toForm(found) : EMPTY);
        setSubmitted(false);
        setPhotoError(null);
        setMessage(null);
        setSaving(false);
        setPendingFile(null);
        setPreview(null);
        setStatus({ loading: false, fromSeed, notFound: Boolean(editId && !found) });
      })
      .catch(() => active && setStatus({ loading: false, fromSeed: false, notFound: false, error: true }));
    return () => {
      active = false;
    };
  }, [editId]);

  useEffect(() => () => preview && URL.revokeObjectURL(preview), [preview]);

  const estimate = useMemo(() => estimateFromSeasonings(cleanRows(form.seasonings)), [form.seasonings]);
  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));
  const toggle = (key, value) => setForm((f) => ({ ...f, [key]: f[key].includes(value) ? f[key].filter((x) => x !== value) : [...f[key], value] }));

  function updateRow(list, i, key, value) {
    setForm((f) => ({ ...f, [list]: f[list].map((r, j) => (j === i ? { ...r, [key]: value } : r)) }));
  }
  const addRow = (list, unit) => setForm((f) => ({ ...f, [list]: [...f[list], { name: "", qty: "", unit }] }));
  const removeRow = (list, i) => setForm((f) => ({ ...f, [list]: f[list].filter((_, j) => j !== i) }));

  function pickFile(file) {
    if (!file) return;
    if (!/^image\/(jpeg|png|webp)$/.test(file.type)) {
      setPhotoError("ใช้ได้เฉพาะไฟล์ JPG, PNG หรือ WebP");
      return;
    }
    if (file.size > MAX_BYTES) {
      setPhotoError("ไฟล์ใหญ่เกิน 5 MB");
      return;
    }
    setPhotoError(null);
    setPendingFile(file);
    setPreview(URL.createObjectURL(file));
  }

  function validate(form) {
    const e = {};
    if (!form.name.trim()) e.name = "กรอกชื่อเมนู";
    if (!form.meals.length) e.meals = "เลือกอย่างน้อย 1 มื้อ";
    if (!form.diseases.length) e.diseases = "เลือกอย่างน้อย 1 โรค";
    if (!(Number(form.kcal) > 0)) e.kcal = "กรอกพลังงานเป็นตัวเลข";
    if (!cleanRows(form.ingredients).length) e.ingredients = "เพิ่มวัตถุดิบอย่างน้อย 1 รายการ";
    if (!form.stepsText.trim()) e.steps = "กรอกวิธีทำ";
    return e;
  }

  async function onSave(published) {
    setSubmitted(true);
    if (Object.keys(validate(form)).length) {
      setMessage({ type: "error", text: "ยังกรอกไม่ครบ ดูช่องที่มีข้อความสีแดง" });
      return;
    }
    setSaving(true);
    setMessage(null);
    try {
      const id = idRef.current ?? newDishId();
      idRef.current = id;
      let photoUrl = form.photoUrl;
      if (pendingFile) photoUrl = await uploadDishPhoto(pendingFile, id);
      const steps = form.stepsText
        .split("\n")
        .map((s) => s.replace(/^\s*\d+[.)]\s*/, "").trim())
        .filter(Boolean);
      await saveDish({
        id,
        name: form.name.trim(),
        desc: form.desc.trim(),
        meals: form.meals,
        kcal: Number(form.kcal),
        sodium: form.sodium === "" ? estimate.sodium : Number(form.sodium),
        sugarTsp: form.sugarTsp === "" ? estimate.sugarTsp : Number(form.sugarTsp),
        diseases: form.diseases,
        ingredients: cleanRows(form.ingredients),
        seasonings: cleanRows(form.seasonings),
        steps,
        note: form.note.trim(),
        photoUrl,
        photoCredit: photoUrl ? form.photoCredit.trim() : "",
        published,
      });
      router.push("/admin");
    } catch (err) {
      const quota = err?.name === "QuotaExceededError";
      setMessage({ type: "error", text: quota ? "พื้นที่เก็บในเบราว์เซอร์เต็ม (โหมดทดลอง) ลองใช้รูปเล็กลง" : "บันทึกไม่สำเร็จ ลองใหม่อีกครั้ง" });
      setSaving(false);
    }
  }

  const errors = { ...(submitted ? validate(form) : {}), photo: photoError };

  if (status.loading) return <p className="p-10 text-muted">กำลังโหลด…</p>;

  const blocked = status.fromSeed || status.notFound;
  const shownPhoto = preview ?? form.photoUrl;

  return (
    <>
      <AdminHero
        title={editId ? "แก้ไขเมนู" : "เพิ่มเมนูใหม่"}
        intro={editId ? form.name : "กรอกข้อมูล แนบรูป แล้วกดบันทึก"}
        action={
          <Link href="/admin" className="font-semibold text-white underline">
            ← กลับไปรายการเมนู
          </Link>
        }
      />
      <PageBody>
        {blocked ? (
          <div className="rounded-[22px] border border-mint-line bg-white p-6">
            <p className="mb-3">{status.notFound ? "ไม่พบเมนูนี้" : "ฐานข้อมูลยังว่าง กด \"นำเข้าเมนูเริ่มต้น\" ในหน้ารายการเมนูก่อน แล้วจึงเพิ่มหรือแก้ไขเมนู"}</p>
            <Link href="/admin" className="font-semibold text-brand-strong underline">
              กลับไปรายการเมนู
            </Link>
          </div>
        ) : (
          <form onSubmit={(e) => e.preventDefault()} noValidate className="flex flex-wrap gap-6">
            <div className="flex flex-[1_1_320px] flex-col gap-6">
              <Section title="รูปอาหาร">
                <div
                  onDragOver={(e) => {
                    e.preventDefault();
                    setDragOver(true);
                  }}
                  onDragLeave={() => setDragOver(false)}
                  onDrop={(e) => {
                    e.preventDefault();
                    setDragOver(false);
                    pickFile(e.dataTransfer.files?.[0]);
                  }}
                  className={`overflow-hidden rounded-2xl border-2 border-dashed ${dragOver ? "border-brand-strong bg-mint" : "border-mint-line"}`}
                >
                  {shownPhoto ? (
                    <DishImage dish={{ name: form.name || "รูปเมนู", photoUrl: shownPhoto }} />
                  ) : (
                    <div className="flex aspect-[4/3] items-center justify-center p-4 text-center text-muted">ลากไฟล์รูปมาวางที่นี่ หรือกดปุ่มเลือกรูป</div>
                  )}
                </div>
                <input
                  ref={fileRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  className="sr-only"
                  aria-label="เลือกไฟล์รูปอาหาร"
                  onChange={(e) => pickFile(e.target.files?.[0])}
                />
                <div className="mt-3 flex gap-2">
                  <button type="button" onClick={() => fileRef.current?.click()} className="min-h-11 flex-1 cursor-pointer rounded-xl border-[1.5px] border-brand-strong font-semibold text-brand-strong hover:bg-mint">
                    {shownPhoto ? "เปลี่ยนรูป" : "เลือกรูป"}
                  </button>
                  {shownPhoto && (
                    <button
                      type="button"
                      onClick={() => {
                        setPendingFile(null);
                        setPreview(null);
                        setForm((f) => ({ ...f, photoUrl: null }));
                      }}
                      className="min-h-11 cursor-pointer rounded-xl px-4 font-semibold text-red-700 hover:bg-red-50"
                    >
                      ลบรูป
                    </button>
                  )}
                </div>
                {errors.photo && <p className="mt-1 text-sm text-red-700">{errors.photo}</p>}
                <p className="mt-2 text-sm text-muted">ไฟล์ JPG หรือ PNG ไม่เกิน 5 MB แนะนำแนวนอน 4:3 ระบบย่อรูปให้อัตโนมัติ</p>
                <TextInput id="credit" label="เครดิตรูป" value={form.photoCredit} onChange={set("photoCredit")} placeholder="เช่น ถ่ายเอง หรือชื่อช่างภาพ + สัญญาอนุญาต" />
              </Section>

              <Section title="เหมาะกับโรค" error={errors.diseases}>
                <div className="grid grid-cols-2 gap-1">
                  {DISEASES.map((d) => (
                    <label key={d.id} className="flex min-h-11 cursor-pointer items-center gap-2 rounded-lg px-1 hover:bg-mint">
                      <input type="checkbox" checked={form.diseases.includes(d.id)} onChange={() => toggle("diseases", d.id)} className="size-5 accent-brand-strong" />
                      {d.name}
                    </label>
                  ))}
                </div>
              </Section>
            </div>

            <div className="flex flex-[2_1_480px] flex-col gap-6">
              <Section title="ข้อมูลเมนู">
                <div className="flex flex-col gap-4">
                  <TextInput id="dn" label="ชื่อเมนู" value={form.name} onChange={set("name")} error={errors.name} />
                  <fieldset>
                    <legend className="mb-1.5 font-semibold">มื้อ</legend>
                    <div className="flex flex-wrap gap-2">
                      {MEALS.map((m) => (
                        <label key={m.id} className="flex min-h-11 cursor-pointer items-center gap-2 rounded-full border-[1.5px] border-line px-4">
                          <input type="checkbox" checked={form.meals.includes(m.id)} onChange={() => toggle("meals", m.id)} className="size-5 accent-brand-strong" />
                          {m.label}
                        </label>
                      ))}
                    </div>
                    {errors.meals && <p className="mt-1 text-sm text-red-700">{errors.meals}</p>}
                  </fieldset>
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                    <TextInput id="kc" label="พลังงาน (kcal ต่อที่)" inputMode="numeric" value={form.kcal} onChange={set("kcal")} error={errors.kcal} />
                    <TextInput id="na" label="โซเดียม (มก. ต่อที่)" inputMode="numeric" value={form.sodium} onChange={set("sodium")} placeholder={`ประมาณ ${estimate.sodium}`} />
                    <TextInput id="su" label="น้ำตาลเพิ่ม (ช้อนชา)" inputMode="decimal" value={form.sugarTsp} onChange={set("sugarTsp")} placeholder={`ประมาณ ${estimate.sugarTsp}`} />
                  </div>
                  <TextInput id="ds" label="คำอธิบายสั้น" value={form.desc} onChange={set("desc")} />
                </div>
              </Section>

              <RowsSection
                title="วัตถุดิบ (ต่อ 1 ที่)"
                list="ingredients"
                rows={form.ingredients}
                error={errors.ingredients}
                onChange={updateRow}
                onAdd={() => addRow("ingredients", "กรัม")}
                onRemove={removeRow}
              />
              <RowsSection
                title="เครื่องปรุง (ต่อ 1 ที่)"
                hint={
                  <span className="flex flex-wrap items-center gap-2 text-sm text-muted">
                    คำนวณจากเครื่องปรุง: โซเดียม ~{estimate.sodium} มก. น้ำตาล {estimate.sugarTsp} ช้อนชา
                    <button
                      type="button"
                      onClick={() => setForm((f) => ({ ...f, sodium: String(estimate.sodium), sugarTsp: String(estimate.sugarTsp) }))}
                      className="cursor-pointer font-semibold text-brand-strong underline"
                    >
                      ใช้ค่านี้
                    </button>
                  </span>
                }
                list="seasonings"
                rows={form.seasonings}
                onChange={updateRow}
                onAdd={() => addRow("seasonings", "ช้อนชา")}
                onRemove={removeRow}
              />

              <Section title="วิธีทำ" error={errors.steps}>
                <label htmlFor="st" className="sr-only">
                  วิธีทำ
                </label>
                <textarea
                  id="st"
                  rows={5}
                  value={form.stepsText}
                  onChange={set("stepsText")}
                  placeholder={"1. ขั้นตอนแรก\n2. ขั้นตอนถัดไป"}
                  className="w-full rounded-xl border-[1.5px] border-line px-3.5 py-2.5"
                />
                <p className="text-sm text-muted">บรรทัดละ 1 ขั้นตอน</p>
                <div className="mt-4">
                  <TextInput id="note" label="หมายเหตุ (ถ้ามี)" value={form.note} onChange={set("note")} placeholder="เช่น ไม่เหมาะกับโรคไต เพราะ…" />
                </div>
              </Section>

              {message && (
                <p role="alert" className={message.type === "error" ? "text-red-700" : "text-brand-deep"}>
                  {message.text}
                </p>
              )}
              <div className="flex flex-wrap justify-end gap-3">
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => onSave(false)}
                  className="min-h-12 cursor-pointer rounded-[14px] border-[1.5px] border-brand-strong px-5 font-semibold text-brand-strong hover:bg-white disabled:opacity-60"
                >
                  บันทึกฉบับร่าง
                </button>
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => onSave(true)}
                  className="min-h-12 cursor-pointer rounded-[14px] bg-brand-strong px-6 font-semibold text-white hover:bg-brand-deep disabled:opacity-60"
                >
                  {saving ? "กำลังบันทึก…" : "บันทึกและเผยแพร่"}
                </button>
              </div>
            </div>
          </form>
        )}
      </PageBody>
    </>
  );
}

function Section({ title, error, hint, children }) {
  return (
    <section className="rounded-[22px] border border-mint-line bg-white p-5 sm:p-6">
      <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="font-serif text-xl font-bold">{title}</h2>
        {hint}
      </div>
      {children}
      {error && <p className="mt-2 text-sm text-red-700">{error}</p>}
    </section>
  );
}

function TextInput({ id, label, error, ...props }) {
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block font-semibold">
        {label}
      </label>
      <input id={id} aria-invalid={error ? true : undefined} className={`min-h-11 w-full rounded-xl border-[1.5px] px-3.5 ${error ? "border-red-600" : "border-line"}`} {...props} />
      {error && <p className="mt-1 text-sm text-red-700">{error}</p>}
    </div>
  );
}

function RowsSection({ title, hint, list, rows, error, onChange, onAdd, onRemove }) {
  return (
    <Section title={title} hint={hint} error={error}>
      <div className="flex flex-col gap-2">
        {rows.map((r, i) => (
          <div key={i} className="grid grid-cols-[1fr_5rem_7rem_2.75rem] items-center gap-2">
            <label className="sr-only" htmlFor={`${list}-n${i}`}>
              ชื่อ แถว {i + 1}
            </label>
            <input id={`${list}-n${i}`} value={r.name} onChange={(e) => onChange(list, i, "name", e.target.value)} placeholder="ชื่อ" className="min-h-11 rounded-xl border-[1.5px] border-line px-3" />
            <label className="sr-only" htmlFor={`${list}-q${i}`}>
              ปริมาณ แถว {i + 1}
            </label>
            <input
              id={`${list}-q${i}`}
              value={r.qty ?? ""}
              disabled={r.unit === "ตามชอบ"}
              onChange={(e) => onChange(list, i, "qty", e.target.value)}
              placeholder="เช่น ½"
              className="min-h-11 rounded-xl border-[1.5px] border-line px-3 disabled:bg-slate-50"
            />
            <label className="sr-only" htmlFor={`${list}-u${i}`}>
              หน่วย แถว {i + 1}
            </label>
            <select id={`${list}-u${i}`} value={r.unit} onChange={(e) => onChange(list, i, "unit", e.target.value)} className="min-h-11 rounded-xl border-[1.5px] border-line bg-white px-2">
              {(UNITS.includes(r.unit) ? UNITS : [r.unit, ...UNITS]).map((u) => (
                <option key={u}>{u}</option>
              ))}
            </select>
            <button
              type="button"
              aria-label={`ลบแถว ${i + 1}`}
              onClick={() => onRemove(list, i)}
              className="flex size-11 cursor-pointer items-center justify-center rounded-lg text-muted hover:bg-red-50 hover:text-red-700"
            >
              <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                <path d="M6 6l12 12M18 6L6 18" />
              </svg>
            </button>
          </div>
        ))}
      </div>
      <button type="button" onClick={onAdd} className="mt-3 min-h-11 cursor-pointer rounded-xl px-3 font-semibold text-brand-strong hover:bg-mint">
        + เพิ่มแถว
      </button>
    </Section>
  );
}
