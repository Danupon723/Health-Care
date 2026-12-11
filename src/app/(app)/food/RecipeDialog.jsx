"use client";

import { useEffect, useRef, useState } from "react";
import { DISEASE_BY_ID, MEAL_LABEL } from "@/data/diseases";
import { formatQty } from "@/lib/format";
import { DishImage } from "@/components/DishImage";

export function RecipeDialog({ dish, onClose }) {
  const ref = useRef(null);
  const [servings, setServings] = useState(1);

  useEffect(() => {
    const el = ref.current;
    if (dish && el && !el.open) el.showModal();
    if (!dish && el?.open) el.close();
  }, [dish]);

  if (!dish) return null;

  const sodium = Math.round(dish.sodium * servings);
  const sugar = dish.sugarTsp * servings;

  return (
    <dialog
      ref={ref}
      aria-label={`สูตร${dish.name}`}
      onClose={onClose}
      onClick={(e) => e.target === ref.current && ref.current.close()}
      className="dialog-pop m-auto max-h-[92dvh] w-[min(960px,94vw)] overflow-y-auto rounded-[24px] bg-white p-0 text-ink backdrop:bg-ink/60 backdrop:backdrop-blur-sm"
    >
      <div className="flex flex-wrap gap-6 p-5 sm:p-7">
        <figure className="flex-[1_1_300px]">
          <DishImage dish={dish} className="rounded-2xl" />
          {dish.photoCredit && (
            <figcaption className="mt-1.5 text-xs text-muted">
              รูป: {dish.photoCredit}
            </figcaption>
          )}
        </figure>
        <div className="flex flex-[1_1_320px] flex-col gap-3">
          <div className="flex items-start justify-between gap-3">
            <div>
              <span className="inline-block rounded-full bg-mint px-3 py-0.5 text-sm font-semibold text-brand-deep">
                มื้อ{dish.meals.map((m) => MEAL_LABEL[m]).join(" / ")}
              </span>
              <h2 className="mt-2 font-serif text-3xl leading-tight font-bold">
                {dish.name}
              </h2>
              {dish.desc && <p className="mt-1 text-muted">{dish.desc}</p>}
            </div>
            <button
              type="button"
              onClick={() => ref.current.close()}
              aria-label="ปิดสูตร"
              className="flex min-h-11 shrink-0 cursor-pointer items-center gap-1.5 rounded-full border border-mint-line px-3.5 hover:border-brand-soft hover:bg-mint"
            >
              ปิด
              <svg
                aria-hidden="true"
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
              >
                <path d="M6 6l12 12M18 6L6 18" />
              </svg>
            </button>
          </div>
          <div className="grid grid-cols-3 gap-2.5">
            <Stat
              value={Math.round(dish.kcal * servings).toLocaleString("th-TH")}
              label={servings > 1 ? `kcal (${servings} ที่)` : "kcal ต่อที่"}
            />
            <Stat
              value={`~${sodium.toLocaleString("th-TH")}`}
              label="มก. โซเดียม"
            />
            <Stat
              value={formatQty(sugar, "ช้อนชา").replace(" ช้อนชา", "")}
              label="ช้อนชา น้ำตาลเพิ่ม"
            />
          </div>
          <div className="flex items-center justify-between rounded-xl border border-mint-line px-4 py-2">
            <span className="font-semibold">จำนวนที่</span>
            <span className="flex items-center gap-3">
              <StepButton
                label="ลดจำนวนที่"
                disabled={servings <= 1}
                onClick={() => setServings((s) => s - 1)}
              >
                −
              </StepButton>
              <b aria-live="polite" className="w-6 text-center text-xl">
                {servings}
              </b>
              <StepButton
                label="เพิ่มจำนวนที่"
                disabled={servings >= 4}
                onClick={() => setServings((s) => s + 1)}
              >
                +
              </StepButton>
            </span>
          </div>
        </div>
      </div>

      <div className="grid gap-6 border-t border-mint-line p-5 sm:p-7 md:grid-cols-2">
        <QtyTable
          title="วัตถุดิบ"
          head="รายการ"
          rows={dish.ingredients}
          servings={servings}
        />
        <QtyTable
          title="เครื่องปรุง"
          head="เครื่องปรุง"
          rows={dish.seasonings}
          servings={servings}
          empty="ไม่ต้องปรุงเพิ่ม"
        />
        <section>
          <h3 className="mb-2 font-serif text-xl font-bold">วิธีทำ</h3>
          <ol className="space-y-2.5">
            {dish.steps.map((s, i) => (
              <li key={i} className="flex gap-3">
                <span
                  aria-hidden="true"
                  className="flex size-7 shrink-0 items-center justify-center rounded-full bg-brand-strong text-sm font-bold text-white"
                >
                  {i + 1}
                </span>
                <span className="pt-0.5">{s}</span>
              </li>
            ))}
          </ol>
        </section>
        <section>
          <h3 className="mb-2 font-serif text-xl font-bold">เหมาะกับ</h3>
          <div className="flex flex-wrap gap-1.5">
            {dish.diseases.map((id) => (
              <span
                key={id}
                className="rounded-full bg-mint px-3 py-1 text-sm font-semibold text-brand-deep"
              >
                {DISEASE_BY_ID[id]?.name ?? id}
              </span>
            ))}
          </div>
          {dish.note && (
            <p className="mt-3 rounded-xl bg-amber-50 px-3.5 py-2.5 text-[15px] text-amber-900">
              {dish.note}
            </p>
          )}
        </section>
      </div>
    </dialog>
  );
}

function Stat({ value, label }) {
  return (
    <div className="rounded-[14px] bg-mint px-3 py-2.5 text-center">
      <div className="font-serif text-2xl font-bold">{value}</div>
      <div className="text-xs text-muted sm:text-sm">{label}</div>
    </div>
  );
}

function StepButton({ label, children, ...props }) {
  return (
    <button
      type="button"
      aria-label={label}
      className="flex size-11 cursor-pointer items-center justify-center rounded-full border-[1.5px] border-brand-strong text-xl font-bold text-brand-strong hover:bg-mint disabled:cursor-not-allowed disabled:opacity-40"
      {...props}
    >
      {children}
    </button>
  );
}

function QtyTable({ title, head, rows, servings, empty }) {
  return (
    <section>
      <h3 className="mb-2 font-serif text-xl font-bold">{title}</h3>
      {rows.length === 0 ? (
        <p className="text-muted">{empty}</p>
      ) : (
        <table className="w-full border-collapse text-left">
          <thead>
            <tr className="border-b border-mint-line text-sm text-muted">
              <th className="py-1.5 font-semibold">{head}</th>
              <th className="py-1.5 text-right font-semibold">
                ปริมาณ ({servings} ที่)
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r, i) => (
              <tr key={i} className="border-b border-mint-line last:border-0">
                <td className="py-2 pr-3">{r.name}</td>
                <td className="py-2 text-right whitespace-nowrap">
                  {formatQty(r.qty === null ? null : r.qty * servings, r.unit)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </section>
  );
}
