"use client";

import { useState } from "react";

function EyeIcon({ off }) {
  return (
    <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z" />
      <circle cx="12" cy="12" r="3" />
      {off && <path d="M3 3l18 18" />}
    </svg>
  );
}

export function Field({ id, label, suffix, error, hint, className = "", type = "text", ...inputProps }) {
  const [show, setShow] = useState(false);
  const isPassword = type === "password";
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1.5 block font-semibold">
        {label}
      </label>
      <div className="relative">
        <input
          id={id}
          type={isPassword && show ? "text" : type}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${id}-error` : hint ? `${id}-hint` : undefined}
          className={`min-h-12 w-full rounded-xl border-[1.5px] bg-white px-3.5 py-2.5 text-base text-ink placeholder:text-slate-400 hover:border-slate-500 focus:border-brand focus:outline-none focus-visible:ring-4 focus-visible:ring-brand/20 focus-visible:outline-none ${
            error ? "border-red-600 bg-red-50/40" : "border-line"
          } ${suffix || isPassword ? "pr-14" : ""}`}
          {...inputProps}
        />
        {suffix && <span className="pointer-events-none absolute top-3 right-3.5 text-[15px] text-muted">{suffix}</span>}
        {isPassword && (
          <button
            type="button"
            onClick={() => setShow((s) => !s)}
            aria-label={show ? "ซ่อนรหัสผ่าน" : "แสดงรหัสผ่าน"}
            aria-pressed={show}
            className="absolute top-1/2 right-1.5 flex size-10 -translate-y-1/2 cursor-pointer items-center justify-center rounded-lg text-muted hover:bg-mint hover:text-brand-strong"
          >
            <EyeIcon off={show} />
          </button>
        )}
      </div>
      {error ? (
        <p id={`${id}-error`} className="mt-1 text-sm text-red-700">
          {error}
        </p>
      ) : (
        hint && (
          <p id={`${id}-hint`} className="mt-1 text-sm text-muted">
            {hint}
          </p>
        )
      )}
    </div>
  );
}

/** วงหมุนเล็กๆ ระหว่างรอ */
export function Spinner({ className = "" }) {
  return (
    <svg aria-hidden="true" className={`size-5 animate-spin ${className}`} viewBox="0 0 24 24" fill="none">
      <circle cx="12" cy="12" r="9" stroke="currentColor" strokeOpacity=".25" strokeWidth="3" />
      <path d="M21 12a9 9 0 0 0-9-9" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}
