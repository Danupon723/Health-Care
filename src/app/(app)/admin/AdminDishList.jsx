"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { DISEASES, DISEASE_BY_ID, MEAL_LABEL } from "@/data/diseases";
import { importSeedDishes, listAllDishes, removeDish } from "@/lib/dishes";
import { AdminHero } from "@/components/AdminHero";
import { DishImage } from "@/components/DishImage";
import { PageBody } from "@/components/PageHero";
import { Spinner } from "@/components/Field";
import { IconSparkle } from "@/components/Icons";

export function AdminDishList() {
  const [state, setState] = useState({
    dishes: [],
    fromSeed: false,
    loading: true,
    error: null,
  });
  const [q, setQ] = useState("");
  const [disease, setDisease] = useState("all");
  const [confirmId, setConfirmId] = useState(null);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    try {
      const { dishes, fromSeed } = await listAllDishes();
      setState({ dishes, fromSeed, loading: false, error: null });
    } catch {
      setState((s) => ({ ...s, loading: false, error: "โหลดเมนูไม่สำเร็จ" }));
    }
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- โหลดข้อมูลครั้งแรกหลัง mount
    load();
  }, [load]);

  const shown = useMemo(() => {
    const term = q.trim().toLowerCase();
    return state.dishes.filter(
      (d) =>
        (disease === "all" || d.diseases.includes(disease)) &&
        (!term || d.name.toLowerCase().includes(term)),
    );
  }, [state.dishes, q, disease]);

  const published = state.dishes.filter((d) => d.published).length;

  async function onDelete(id) {
    setBusy(true);
    try {
      await removeDish(id);
      setConfirmId(null);
      await load();
    } catch {
      setState((s) => ({ ...s, error: "ลบไม่สำเร็จ" }));
    } finally {
      setBusy(false);
    }
  }

  async function onImport() {
    setBusy(true);
    try {
      await importSeedDishes();
      await load();
    } catch {
      setState((s) => ({
        ...s,
        error: "นำเข้าไม่สำเร็จ ตรวจสอบว่าบัญชีนี้เป็นแอดมินใน Firebase",
      }));
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <AdminHero
        title="จัดการเมนูอาหาร"
        intro="เพิ่มเมนูใหม่พร้อมรูป แก้สูตร และกำหนดว่าเมนูเหมาะกับโรคไหน"
        action={
          <Link
            href="/admin/edit"
            className="flex min-h-12 items-center gap-2 rounded-[14px] bg-accent px-5 font-semibold text-black no-underline hover:bg-[#fb923c]"
          >
            <span aria-hidden="true" className="text-xl leading-none">
              +
            </span>
            เพิ่มเมนูใหม่
          </Link>
        }
      />
      <PageBody>
        <div className="mb-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <Stat value={state.dishes.length} label="เมนูทั้งหมด" />
          <Stat value={published} label="เผยแพร่แล้ว" />
          <Stat value={state.dishes.length - published} label="ฉบับร่าง" />
          <Stat value={DISEASES.length} label="กลุ่มโรค" />
        </div>

        <section className="rounded-[24px] border border-mint-line bg-white p-5 sm:p-6">
          {state.fromSeed && (
            <div className="mb-5 flex flex-wrap items-center gap-4 rounded-[20px] border-2 border-dashed border-accent/60 bg-orange-50 px-5 py-4">
              <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-accent text-black">
                <IconSparkle size={24} />
              </span>
              <div className="flex-[1_1_260px]">
                <p className="font-serif text-lg font-bold text-ink">
                  ขั้นสุดท้าย: นำเมนูเริ่มต้น 40 เมนูเข้าฐานข้อมูล
                </p>
                <p className="text-[15px] text-[#7c2d12]">
                  ตอนนี้ฐานข้อมูลยังว่าง กดครั้งเดียวแล้วจะแก้ไข เพิ่ม
                  หรือซ่อนเมนูได้ทุกจาน
                </p>
              </div>
              <button
                type="button"
                disabled={busy}
                onClick={onImport}
                className="flex min-h-12 cursor-pointer items-center gap-2 rounded-full bg-brand-strong px-6 font-semibold text-white hover:bg-brand-deep disabled:cursor-wait disabled:opacity-70"
              >
                {busy && <Spinner />}
                {busy ? "กำลังนำเข้า…" : "นำเข้าเมนูเริ่มต้น"}
              </button>
            </div>
          )}
          <div className="mb-4 flex flex-wrap gap-3">
            <label htmlFor="aq" className="sr-only">
              ค้นหาเมนู
            </label>
            <input
              id="aq"
              type="search"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="ค้นหาชื่อเมนู"
              className="min-h-11 flex-[1_1_240px] rounded-full border-[1.5px] border-mint-line px-4 hover:border-slate-400 focus:border-brand focus:outline-none focus-visible:ring-4 focus-visible:ring-brand/20 focus-visible:outline-none"
            />
            <label htmlFor="af" className="sr-only">
              กรองตามโรค
            </label>
            <select
              id="af"
              value={disease}
              onChange={(e) => setDisease(e.target.value)}
              className="min-h-11 rounded-full border-[1.5px] border-mint-line bg-white px-4"
            >
              <option value="all">ทุกโรค</option>
              {DISEASES.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name}
                </option>
              ))}
            </select>
          </div>

          {state.error && (
            <p role="alert" className="mb-3 text-red-700">
              {state.error}
            </p>
          )}

          {state.loading ? (
            <div role="status" className="space-y-3">
              <span className="sr-only">กำลังโหลด…</span>
              {[0, 1, 2, 3].map((k) => (
                <div key={k} className="flex items-center gap-4">
                  <div className="skeleton h-14 w-20 rounded-lg" />
                  <div className="skeleton h-5 flex-1 rounded-md" />
                  <div className="skeleton h-5 w-24 rounded-md" />
                </div>
              ))}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[760px] border-collapse text-left">
                <thead>
                  <tr className="border-b border-mint-line text-sm text-muted">
                    <th className="py-2 font-semibold">รูป</th>
                    <th className="py-2 font-semibold">ชื่อเมนู</th>
                    <th className="py-2 font-semibold">มื้อ</th>
                    <th className="py-2 font-semibold">เหมาะกับ</th>
                    <th className="py-2 font-semibold">kcal</th>
                    <th className="py-2 font-semibold">สถานะ</th>
                    <th className="py-2 text-right font-semibold">จัดการ</th>
                  </tr>
                </thead>
                <tbody>
                  {shown.map((d) => (
                    <tr
                      key={d.id}
                      className="border-b border-mint-line transition-colors last:border-0 hover:bg-mint/60"
                    >
                      <td className="py-2 pr-3">
                        <div className="w-20 overflow-hidden rounded-lg">
                          <DishImage dish={d} />
                        </div>
                      </td>
                      <td className="py-2 pr-3 font-semibold">{d.name}</td>
                      <td className="py-2 pr-3">
                        {d.meals.map((m) => MEAL_LABEL[m]).join(", ")}
                      </td>
                      <td className="py-2 pr-3 text-[15px]">
                        {d.diseases
                          .slice(0, 3)
                          .map((id) => DISEASE_BY_ID[id]?.name)
                          .join(", ")}
                        {d.diseases.length > 3 && (
                          <span className="text-muted">
                            {" "}
                            +{d.diseases.length - 3}
                          </span>
                        )}
                      </td>
                      <td className="py-2 pr-3">{d.kcal}</td>
                      <td className="py-2 pr-3">
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-sm font-semibold ${d.published ? "bg-[#d1fae5] text-brand-deep" : "bg-slate-100 text-slate-700"}`}
                        >
                          {d.published ? "เผยแพร่" : "ฉบับร่าง"}
                        </span>
                      </td>
                      <td className="py-2 text-right whitespace-nowrap">
                        {confirmId === d.id ? (
                          <span className="inline-flex items-center gap-2">
                            <span className="text-sm">ลบจริงไหม?</span>
                            <button
                              type="button"
                              disabled={busy}
                              onClick={() => onDelete(d.id)}
                              className="min-h-11 cursor-pointer rounded-lg bg-red-700 px-3 font-semibold text-white"
                            >
                              ลบ
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmId(null)}
                              className="min-h-11 cursor-pointer rounded-lg border border-line px-3"
                            >
                              ยกเลิก
                            </button>
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-2">
                            {state.fromSeed ? (
                              <span className="text-sm text-muted">
                                นำเข้าก่อน
                              </span>
                            ) : (
                              <>
                                <Link
                                  href={`/admin/edit?id=${encodeURIComponent(d.id)}`}
                                  className="flex min-h-11 items-center rounded-lg border-[1.5px] border-brand-strong px-3 font-semibold text-brand-strong no-underline hover:bg-mint"
                                >
                                  แก้ไข
                                </Link>
                                <button
                                  type="button"
                                  onClick={() => setConfirmId(d.id)}
                                  className="min-h-11 cursor-pointer rounded-lg px-3 font-semibold text-red-700 hover:bg-red-50"
                                >
                                  ลบ
                                </button>
                              </>
                            )}
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          <p className="mt-3 text-sm text-muted">
            แสดง {shown.length} จาก {state.dishes.length} เมนู
          </p>
        </section>
      </PageBody>
    </>
  );
}

function Stat({ value, label }) {
  return (
    <div className="rounded-[20px] border border-mint-line bg-white px-5 py-4">
      <div className="font-serif text-3xl font-bold">{value}</div>
      <div className="text-sm text-muted">{label}</div>
    </div>
  );
}
