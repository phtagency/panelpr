function counterTone(length, recommended, maxLength) {
  if (maxLength && length > maxLength) return "text-danger";
  if (maxLength && length > maxLength * 0.95) return "text-warning";
  if (recommended && length > recommended) return "text-warning";
  return "text-muted";
}

export default function Field({
  id,
  label,
  value,
  onChange,
  help,
  error,
  multiline = false,
  rows = 4,
  maxLength,
  recommended,
  required = false,
  type = "text",
  placeholder,
  className = "",
}) {
  const length = String(value ?? "").length;
  const describedBy = [help ? `${id}-help` : null, error ? `${id}-error` : null]
    .filter(Boolean)
    .join(" ");

  const controlClass = `mt-2 w-full rounded-control border bg-page px-4 py-3 text-sm text-ink outline-none transition placeholder:text-muted/70 focus:border-brand focus:ring-4 focus:ring-brand/10 ${
    error ? "border-danger/60" : "border-line"
  }`;

  return (
    <div className={className}>
      <div className="flex items-baseline justify-between gap-3">
        <label htmlFor={id} className="text-sm font-semibold text-ink">
          {label}
          {required ? (
            <span className="ml-1 text-danger" aria-hidden="true">
              *
            </span>
          ) : null}
        </label>
        {maxLength ? (
          <span
            className={`text-[11px] font-medium tabular-nums ${counterTone(length, recommended, maxLength)}`}
          >
            {length}/{maxLength}
          </span>
        ) : null}
      </div>

      {multiline ? (
        <textarea
          id={id}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          rows={rows}
          maxLength={maxLength}
          placeholder={placeholder}
          required={required}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy || undefined}
          className={`${controlClass} resize-y`}
        />
      ) : (
        <input
          id={id}
          type={type}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          maxLength={maxLength}
          placeholder={placeholder}
          required={required}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy || undefined}
          className={controlClass}
        />
      )}

      {help ? (
        <p id={`${id}-help`} className="mt-2 text-xs leading-relaxed text-muted">
          {help}
        </p>
      ) : null}
      {error ? (
        <p id={`${id}-error`} role="alert" className="mt-2 text-xs font-medium text-danger">
          {error}
        </p>
      ) : null}
    </div>
  );
}
