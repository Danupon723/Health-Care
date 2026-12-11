"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { authErrorMessage, useAuth } from "@/lib/auth";
import { Field, Spinner } from "@/components/Field";
import { GoogleIcon } from "@/components/Illustrations";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validate(mode, form) {
  const errors = {};
  if (mode === "signup" && !form.name.trim()) errors.name = "กรอกชื่อเล่น";
  if (!EMAIL_RE.test(form.email.trim())) errors.email = "กรอกอีเมลให้ถูกต้อง";
  if (form.password.length < 6) errors.password = "รหัสผ่านอย่างน้อย 6 ตัว";
  if (mode === "signup" && form.confirm !== form.password) errors.confirm = "รหัสผ่านไม่ตรงกัน";
  return errors;
}

export function LoginForm() {
  const router = useRouter();
  const { user, loading, isDemo, signIn, signUp, signInWithGoogle, signInAsGuest, resetPassword } = useAuth();
  const [mode, setMode] = useState("login");
  const [form, setForm] = useState({ name: "", email: "", password: "", confirm: "", remember: true });
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState(null); // { type: "error" | "info", text }
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!loading && user) router.replace(user.isAdmin ? "/admin" : "/");
  }, [loading, user, router]);

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.type === "checkbox" ? e.target.checked : e.target.value }));

  async function run(action) {
    setBusy(true);
    setStatus(null);
    try {
      await action();
    } catch (err) {
      setStatus({ type: "error", text: authErrorMessage(err) });
    } finally {
      setBusy(false);
    }
  }

  function onSubmit(e) {
    e.preventDefault();
    const found = validate(mode, form);
    setErrors(found);
    if (Object.keys(found).length) return;
    run(() => (mode === "login" ? signIn(form) : signUp(form)));
  }

  function onForgot() {
    if (!EMAIL_RE.test(form.email.trim())) {
      setErrors({ email: "กรอกอีเมลก่อน แล้วกด \"ลืมรหัสผ่าน?\" อีกครั้ง" });
      return;
    }
    run(async () => {
      await resetPassword(form.email);
      setStatus({ type: "info", text: `ส่งลิงก์ตั้งรหัสผ่านใหม่ไปที่ ${form.email.trim()} แล้ว` });
    });
  }

  const switchMode = (next) => {
    setMode(next);
    setErrors({});
    setStatus(null);
  };

  return (
    <form onSubmit={onSubmit} noValidate className="animate-rise flex w-full max-w-[420px] flex-col gap-[18px]">
      <div role="tablist" aria-label="เลือกการเข้าใช้" className="flex rounded-[14px] bg-mint p-1">
        {[
          ["login", "เข้าสู่ระบบ"],
          ["signup", "สมัครสมาชิก"],
        ].map(([key, label]) => (
          <button
            key={key}
            type="button"
            role="tab"
            aria-selected={mode === key}
            onClick={() => switchMode(key)}
            className={`min-h-11 flex-1 cursor-pointer rounded-[10px] font-semibold ${
              mode === key ? "bg-white text-brand-deep ring-1 ring-mint-line" : "text-muted"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      <div>
        <h1 className="mt-1 font-serif text-[34px] leading-tight font-bold">
          {mode === "login" ? "ยินดีต้อนรับกลับมา" : "สมัครสมาชิกฟรี"}
        </h1>
        <p className="text-muted">
          {mode === "login"
            ? "เข้าสู่ระบบเพื่อดูประวัติ BMI และคอร์สออกกำลังกายของคุณ"
            : "บันทึกประวัติ BMI และสถิติการออกกำลังกาย เข้าได้จากทุกเครื่อง"}
        </p>
      </div>

      {isDemo && (
        <p className="rounded-xl border border-amber-300 bg-amber-50 px-3.5 py-2.5 text-sm text-amber-900">
          <strong>โหมดทดลอง:</strong> ยังไม่ได้เชื่อม Firebase บัญชีจะเก็บไว้ในเบราว์เซอร์นี้เท่านั้น
          สมัครด้วยอีเมล <code>admin@demo.local</code> เพื่อลองบัญชีแอดมิน
        </p>
      )}

      {mode === "signup" && (
        <Field id="name" label="ชื่อเล่น" autoComplete="nickname" placeholder="ให้เราเรียกคุณว่าอะไรดี" value={form.name} onChange={set("name")} error={errors.name} />
      )}
      <Field id="email" label="อีเมล" type="email" autoComplete="email" placeholder="you@example.com" value={form.email} onChange={set("email")} error={errors.email} />
      <Field
        id="password"
        label="รหัสผ่าน"
        type="password"
        autoComplete={mode === "login" ? "current-password" : "new-password"}
        value={form.password}
        onChange={set("password")}
        error={errors.password}
        hint={mode === "signup" ? "อย่างน้อย 6 ตัวอักษร" : undefined}
      />
      {mode === "signup" && (
        <Field
          id="confirm"
          label="ยืนยันรหัสผ่าน"
          type="password"
          autoComplete="new-password"
          value={form.confirm}
          onChange={set("confirm")}
          error={errors.confirm}
        />
      )}

      {mode === "login" && (
        <div className="flex items-center justify-between text-[15px]">
          <label className="flex cursor-pointer items-center gap-2">
            <input type="checkbox" checked={form.remember} onChange={set("remember")} className="size-5 accent-brand-strong" />
            จดจำฉันไว้
          </label>
          <button type="button" onClick={onForgot} className="cursor-pointer text-brand-strong underline hover:text-brand-deep">
            ลืมรหัสผ่าน?
          </button>
        </div>
      )}

      {status && (
        <p role={status.type === "error" ? "alert" : "status"} className={status.type === "error" ? "text-red-700" : "text-brand-deep"}>
          {status.text}
        </p>
      )}

      <button
        type="submit"
        disabled={busy}
        className="flex min-h-[54px] cursor-pointer items-center justify-center gap-2.5 rounded-[14px] bg-brand-strong font-serif text-lg font-semibold text-white hover:bg-brand-deep disabled:cursor-wait disabled:opacity-70"
      >
        {busy && <Spinner />}
        {busy ? "กำลังดำเนินการ…" : mode === "login" ? "เข้าสู่ระบบ" : "สร้างบัญชีฟรี"}
      </button>

      <div className="flex items-center gap-3 text-sm text-muted">
        <span className="h-px flex-1 bg-mint-line" />
        หรือ
        <span className="h-px flex-1 bg-mint-line" />
      </div>

      <button
        type="button"
        disabled={busy}
        onClick={() => run(signInWithGoogle)}
        className="flex min-h-[52px] cursor-pointer items-center justify-center gap-3 rounded-[14px] border-[1.5px] border-[#c9d6cf] bg-white font-semibold hover:bg-mint disabled:opacity-60"
      >
        <GoogleIcon />
        เข้าสู่ระบบด้วย Google
      </button>
      <button
        type="button"
        disabled={busy}
        onClick={() => run(signInAsGuest)}
        className="min-h-[52px] cursor-pointer rounded-[14px] border-[1.5px] border-brand-strong font-semibold text-brand-strong hover:bg-mint disabled:opacity-60"
      >
        ลองใช้ก่อน ไม่ต้องสมัคร
      </button>

      <p className="text-center text-muted">
        {mode === "login" ? "ยังไม่มีบัญชี? " : "มีบัญชีแล้ว? "}
        <button
          type="button"
          onClick={() => switchMode(mode === "login" ? "signup" : "login")}
          className="cursor-pointer font-semibold text-brand-strong underline"
        >
          {mode === "login" ? "สมัครสมาชิกฟรี" : "เข้าสู่ระบบ"}
        </button>
      </p>
    </form>
  );
}
