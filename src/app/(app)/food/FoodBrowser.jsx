"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { DISEASES, DISEASE_BY_ID, MEALS, MEAL_LABEL } from "@/data/diseases";
import { SEED, listPublishedDishes } from "@/lib/dishes";
import { DishImage } from "@/components/DishImage";
import { RecipeDialog } from "./RecipeDialog";

export function FoodBrowser() {
  const router = useRouter();
  const params = useSearchParams();
  const diseaseId = DISEASE_BY_ID[params.get("disease")] ? params.get("disease") : null;
  const [dishes, setDishes] = useState(SEED);
  const [meal, setMeal] = useState("all");
  const [q, setQ] = useState("");
  const [openId, setOpenId] = useState(null);
  const [loadError, setLoadError] = useState(false);

  useEffect(() => {
    let active = true;
    listPublishedDishes()
      .then((d) => active && setDishes(d))
      .catch(() => active && setLoadError(true));
    return () => {
      active = false;
    };
  }, []);

  const disease = diseaseId ? DISEASE_BY_ID[diseaseId] : null;
  const shown = useMemo(() => {
    const term = q.trim().toLowerCase();
    return dishes.filter(
      (d) =>
        (!diseaseId || d.diseases.includes(diseaseId)) &&
        (meal === "all" || d.meals.includes(meal)) &&
        (!term || d.name.toLowerCase().includes(term) || d.ingredients.some((i) => i.name.toLowerCase().includes(term))),
    );
  }, [dishes, diseaseId, meal, q]);

  function pickDisease(id) {
    const next = id === diseaseId ? null : id;
    router.replace(next ? `/food?disease=${next}` : "/food", { scroll: false });
  }

  const openDish = dishes.find((d) => d.id === openId) ?? null;

  return (
    <div className="flex flex-col gap-5">
      <section aria-label="เลือกโรค" className="rounded-[22px] border border-mint-line bg-white p-5 sm:p-6">
        <h2 className="mb-3.5 font-serif text-xl font-bold">เลือกโรคประจำตัว หรือเป้าหมาย ({DISEASES.length} กลุ่ม)</h2>
        <div className="flex flex-wrap gap-2">
          {DISEASES.map((d) => {
            const active = d.id === diseaseId;
            return (
              <button
                key={d.id}
                type="button"
                aria-pressed={active}
                onClick={() => pickDisease(d.id)}
                className={`flex min-h-11 cursor-pointer items-center gap-2 rounded-full border-[1.5px] px-4 py-2 text-[15px] font-semibold ${
                  active ? "border-brand-strong bg-brand-strong text-white" : "border-line bg-white text-ink hover:bg-mint"
                }`}
              >
                <span aria-hidden="true" className="size-2.5 rounded-full" style={{ background: d.color }} />
                {d.name}
              </button>
            );
          })}
        </div>
      </section>

      {disease ? (
        <section aria-live="polite" className="flex flex-wrap gap-4">
          <div className="flex-[1_1_260px] rounded-[18px] bg-[#D1FAE5] p-5">
            <h3 className="mb-2 font-serif text-[19px] font-bold text-brand-strong">ควรกิน</h3>
            <ul className="list-disc space-y-1 pl-5">
              {disease.eat.map((x) => (
                <li key={x}>{x}</li>
              ))}
            </ul>
          </div>
          <div className="flex-[1_1_260px] rounded-[18px] bg-[#FFEDD5] p-5">
            <h3 className="mb-2 font-serif text-[19px] font-bold text-[#9a3412]">ควรเลี่ยง</h3>
            <ul className="list-disc space-y-1 pl-5">
              {disease.avoid.map((x) => (
                <li key={x}>{x}</li>
              ))}
            </ul>
          </div>
          <div className="flex-[1_1_260px] rounded-[18px] border border-mint-line bg-white p-5">
            <h3 className="mb-2 font-serif text-[19px] font-bold">เป้าหมายต่อวัน</h3>
            <div className="font-serif text-2xl font-bold text-brand-strong">{disease.goal}</div>
            <p className="mt-2 text-muted">{disease.tip}</p>
          </div>
        </section>
      ) : (
        <p className="rounded-[18px] border border-mint-line bg-white px-5 py-4 text-muted">
          เลือกโรคหรือเป้าหมายด้านบน เพื่อดูหลักการกินและเมนูที่เหมาะ ตอนนี้แสดงทุกเมนู
        </p>
      )}

      <section className="flex flex-wrap items-center gap-3">
        <div role="group" aria-label="กรองตามมื้อ" className="flex flex-wrap gap-1.5">
          {[{ id: "all", label: "ทุกมื้อ" }, ...MEALS].map((m) => (
            <button
              key={m.id}
              type="button"
              aria-pressed={meal === m.id}
              onClick={() => setMeal(m.id)}
              className={`min-h-11 cursor-pointer rounded-full px-4 font-semibold ${
                meal === m.id ? "bg-ink text-white" : "bg-white text-ink ring-1 ring-mint-line hover:bg-mint"
              }`}
            >
              {m.label}
            </button>
          ))}
        </div>
        <label htmlFor="q" className="sr-only">
          ค้นหาเมนู
        </label>
        <input
          id="q"
          type="search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="ค้นหาเมนู เช่น ไก่ ปลา"
          className="min-h-11 flex-[1_1_220px] rounded-xl border-[1.5px] border-line bg-white px-3.5"
        />
        <span aria-live="polite" className="text-muted">
          {shown.length} เมนู{disease ? `ที่เหมาะกับ${disease.name}` : ""}
        </span>
      </section>

      {loadError && <p role="alert" className="text-red-700">โหลดเมนูล่าสุดไม่สำเร็จ กำลังแสดงเมนูเริ่มต้น</p>}

      {shown.length === 0 ? (
        <p className="rounded-[18px] bg-white px-5 py-8 text-center text-muted">ไม่พบเมนูที่ตรงกับตัวกรอง ลองเปลี่ยนมื้อหรือคำค้นหา</p>
      ) : (
        <section className="grid grid-cols-[repeat(auto-fill,minmax(230px,1fr))] gap-4">
          {shown.map((d) => (
            <button
              key={d.id}
              type="button"
              onClick={() => setOpenId(d.id)}
              className="flex cursor-pointer flex-col overflow-hidden rounded-[18px] border border-mint-line bg-white text-left hover:border-brand-soft"
            >
              <div className="relative w-full">
                <DishImage dish={d} />
                <span className="absolute top-2.5 left-2.5 rounded-full bg-white px-2.5 py-0.5 text-[13px] font-semibold">
                  {MEAL_LABEL[d.meals[0]]}
                </span>
              </div>
              <div className="flex flex-col gap-1.5 px-4 pt-3.5 pb-4">
                <b className="font-serif text-lg leading-snug">{d.name}</b>
                <div className="flex flex-wrap gap-1.5 text-[13px]">
                  <span className="rounded-full bg-mint px-2.5 py-0.5 whitespace-nowrap">{d.kcal} kcal</span>
                  <span className="rounded-full bg-mint px-2.5 py-0.5 whitespace-nowrap">โซเดียม ~{d.sodium} มก.</span>
                </div>
              </div>
            </button>
          ))}
        </section>
      )}
      <p className="text-sm text-muted">
        กดที่การ์ดเพื่อเปิดสูตรเต็ม พร้อมปริมาณเครื่องปรุง · รูปถ่ายจาก Wikimedia Commons (ใบอนุญาตฟรี ดูเครดิตในหน้าสูตร)
      </p>

      <RecipeDialog key={openId} dish={openDish} onClose={() => setOpenId(null)} />
    </div>
  );
}
