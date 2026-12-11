"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { DISEASES, DISEASE_BY_ID, MEALS, MEAL_LABEL } from "@/data/diseases";
import { SEED, listPublishedDishes } from "@/lib/dishes";
import { DishImage } from "@/components/DishImage";
import { CardTitle, EmptyState } from "@/components/PageHero";
import { IconBowl, IconCheck, IconSearch, IconX } from "@/components/Icons";
import { RecipeDialog } from "./RecipeDialog";

export function FoodBrowser() {
  const router = useRouter();
  const params = useSearchParams();
  const diseaseId = DISEASE_BY_ID[params.get("disease")]
    ? params.get("disease")
    : null;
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
        (!term ||
          d.name.toLowerCase().includes(term) ||
          d.ingredients.some((i) => i.name.toLowerCase().includes(term))),
    );
  }, [dishes, diseaseId, meal, q]);

  function pickDisease(id) {
    const next = id === diseaseId ? null : id;
    router.replace(next ? `/food?disease=${next}` : "/food", { scroll: false });
  }

  const openDish = dishes.find((d) => d.id === openId) ?? null;

  return (
    <div className="flex flex-col gap-5">
      <section
        aria-label="เลือกโรค"
        className="rounded-[24px] border border-mint-line bg-white p-5 sm:p-6"
      >
        <CardTitle
          icon={<IconBowl />}
          aside={
            diseaseId && (
              <button
                type="button"
                onClick={() => pickDisease(diseaseId)}
                className="min-h-11 cursor-pointer rounded-full px-3 text-[15px] font-semibold text-brand-strong underline-offset-4 hover:underline"
              >
                ล้างตัวเลือก
              </button>
            )
          }
        >
          คุณมีโรคประจำตัว หรือเป้าหมายอะไร?
        </CardTitle>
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
                  active
                    ? "border-brand-strong bg-brand-strong text-white"
                    : "border-mint-line bg-white text-ink hover:border-brand-soft hover:bg-mint"
                }`}
              >
                {active ? (
                  <IconCheck size={16} />
                ) : (
                  <span
                    aria-hidden="true"
                    className="size-2.5 rounded-full"
                    style={{ background: d.color }}
                  />
                )}
                {d.name}
              </button>
            );
          })}
        </div>
      </section>

      {disease ? (
        <section
          key={disease.id}
          aria-live="polite"
          className="animate-rise flex flex-wrap gap-4"
        >
          <div className="flex-[1_1_260px] rounded-[20px] bg-[#D1FAE5] p-5">
            <h3 className="mb-2.5 font-serif text-[19px] font-bold text-brand-deep">
              ควรกิน
            </h3>
            <ul className="space-y-1.5">
              {disease.eat.map((x) => (
                <li key={x} className="flex gap-2">
                  <IconCheck
                    size={18}
                    className="mt-0.5 shrink-0 text-brand-strong"
                  />
                  {x}
                </li>
              ))}
            </ul>
          </div>
          <div className="flex-[1_1_260px] rounded-[20px] bg-[#FFEDD5] p-5">
            <h3 className="mb-2.5 font-serif text-[19px] font-bold text-[#9a3412]">
              ควรเลี่ยง
            </h3>
            <ul className="space-y-1.5">
              {disease.avoid.map((x) => (
                <li key={x} className="flex gap-2">
                  <IconX size={18} className="mt-0.5 shrink-0 text-[#c2410c]" />
                  {x}
                </li>
              ))}
            </ul>
          </div>
          <div className="flex-[1_1_260px] rounded-[20px] border border-mint-line bg-white p-5">
            <h3 className="mb-2 font-serif text-[19px] font-bold">
              เป้าหมายต่อวัน
            </h3>
            <div className="font-serif text-2xl font-bold text-brand-strong">
              {disease.goal}
            </div>
            <p className="mt-2 text-muted">{disease.tip}</p>
          </div>
        </section>
      ) : (
        <p className="rounded-[20px] bg-white/70 px-5 py-4 text-muted ring-1 ring-mint-line">
          แตะโรคหรือเป้าหมายด้านบน เพื่อดูว่าควรกินอะไร ควรเลี่ยงอะไร
          และเมนูที่เหมาะ ตอนนี้แสดงทุกเมนู
        </p>
      )}

      <section className="flex flex-wrap items-center gap-3">
        <div
          role="group"
          aria-label="กรองตามมื้อ"
          className="flex flex-wrap gap-1.5"
        >
          {[{ id: "all", label: "ทุกมื้อ" }, ...MEALS].map((m) => (
            <button
              key={m.id}
              type="button"
              aria-pressed={meal === m.id}
              onClick={() => setMeal(m.id)}
              className={`min-h-11 cursor-pointer rounded-full px-4 font-semibold ${
                meal === m.id
                  ? "bg-ink text-white"
                  : "bg-white text-ink ring-1 ring-mint-line hover:bg-mint"
              }`}
            >
              {m.label}
            </button>
          ))}
        </div>
        <div className="relative flex-[1_1_220px]">
          <label htmlFor="q" className="sr-only">
            ค้นหาเมนู
          </label>
          <IconSearch
            size={20}
            className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-muted"
          />
          <input
            id="q"
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="ค้นหาเมนูหรือวัตถุดิบ เช่น ไก่ ปลา"
            className="min-h-12 w-full rounded-full border-[1.5px] border-mint-line bg-white pr-11 pl-11 hover:border-slate-400 focus:border-brand focus:outline-none focus-visible:ring-4 focus-visible:ring-brand/20 focus-visible:outline-none [&::-webkit-search-cancel-button]:hidden"
          />
          {q && (
            <button
              type="button"
              onClick={() => setQ("")}
              aria-label="ล้างคำค้นหา"
              className="absolute top-1/2 right-1.5 flex size-9 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full text-muted hover:bg-mint"
            >
              <IconX size={18} />
            </button>
          )}
        </div>
        <span aria-live="polite" className="font-semibold text-muted">
          {shown.length} เมนู{disease ? `ที่เหมาะกับ${disease.name}` : ""}
        </span>
      </section>

      {loadError && (
        <p role="alert" className="text-red-700">
          โหลดเมนูล่าสุดไม่สำเร็จ กำลังแสดงเมนูเริ่มต้น
        </p>
      )}

      {shown.length === 0 ? (
        <EmptyState
          icon={<IconSearch size={26} />}
          title="ไม่พบเมนูที่ตรงกับตัวกรอง"
          action={
            <button
              type="button"
              onClick={() => {
                setQ("");
                setMeal("all");
              }}
              className="min-h-11 cursor-pointer rounded-full bg-brand-strong px-5 font-semibold text-white hover:bg-brand-deep"
            >
              ดูทุกเมนู
            </button>
          }
        >
          ลองเปลี่ยนมื้อ หรือค้นหาด้วยคำอื่น
        </EmptyState>
      ) : (
        <section className="grid grid-cols-[repeat(auto-fill,minmax(230px,1fr))] gap-4">
          {shown.map((d, i) => (
            <button
              key={d.id}
              type="button"
              onClick={() => setOpenId(d.id)}
              style={{ animationDelay: `${Math.min(i, 12) * 30}ms` }}
              className="lift animate-rise group flex cursor-pointer flex-col overflow-hidden rounded-[20px] border border-mint-line bg-white text-left"
            >
              <div className="relative w-full overflow-hidden">
                <DishImage
                  dish={d}
                  className="transition-transform duration-500 group-hover:scale-105"
                />
                <span className="absolute top-2.5 left-2.5 rounded-full bg-white/95 px-2.5 py-0.5 text-[13px] font-semibold">
                  {MEAL_LABEL[d.meals[0]]}
                </span>
              </div>
              <div className="flex flex-1 flex-col gap-2 px-4 pt-3.5 pb-4">
                <b className="font-serif text-lg leading-snug">{d.name}</b>
                <div className="mt-auto flex flex-wrap items-center gap-1.5 text-[13px]">
                  <span className="rounded-full bg-mint px-2.5 py-0.5 font-semibold whitespace-nowrap text-brand-deep">
                    {d.kcal} kcal
                  </span>
                  <span
                    className={`rounded-full px-2.5 py-0.5 whitespace-nowrap ${d.sodium > 600 ? "bg-orange-50 text-[#9a3412]" : "bg-slate-100 text-slate-700"}`}
                  >
                    โซเดียม ~{d.sodium} มก.
                  </span>
                  <span className="ml-auto text-[13px] font-semibold text-brand-strong opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">
                    ดูสูตร →
                  </span>
                </div>
              </div>
            </button>
          ))}
        </section>
      )}
      <p className="text-sm text-muted">
        กดที่การ์ดเพื่อเปิดสูตรเต็ม พร้อมปริมาณเครื่องปรุง · รูปถ่ายจาก
        Wikimedia Commons (ใบอนุญาตฟรี ดูเครดิตในหน้าสูตร)
      </p>

      <RecipeDialog
        key={openId}
        dish={openDish}
        onClose={() => setOpenId(null)}
      />
    </div>
  );
}
