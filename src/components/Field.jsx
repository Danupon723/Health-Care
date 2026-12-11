export function Field({ id, label, suffix, error, className = "", ...inputProps }) {
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1.5 block font-semibold">
        {label}
      </label>
      <div className="relative">
        <input
          id={id}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${id}-error` : undefined}
          className={`min-h-12 w-full rounded-xl border-[1.5px] bg-white px-3.5 py-2.5 text-base text-ink ${
            error ? "border-red-600" : "border-line"
          } ${suffix ? "pr-14" : ""}`}
          {...inputProps}
        />
        {suffix && <span className="pointer-events-none absolute top-3 right-3.5 text-[15px] text-muted">{suffix}</span>}
      </div>
      {error && (
        <p id={`${id}-error`} className="mt-1 text-sm text-red-700">
          {error}
        </p>
      )}
    </div>
  );
}
