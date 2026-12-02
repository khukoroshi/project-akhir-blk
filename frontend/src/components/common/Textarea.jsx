import { useId } from "react";
import cx from "../../utils/cx";

export default function Textarea({
  label,
  hint,
  error,
  id,
  className = "",
  maxLength,
  showCount = false,
  value,
  "aria-describedby": ariaDescribedBy,
  ref,
  ...props
}) {
  const autoId = useId();
  const fieldId = id ?? autoId;
  const hintId = hint ? `${fieldId}-hint` : undefined;
  const errorId = error ? `${fieldId}-error` : undefined;
  const countId = showCount && maxLength ? `${fieldId}-count` : undefined;
  const describedBy =
    [ariaDescribedBy, hintId, countId, errorId].filter(Boolean).join(" ") ||
    undefined;
  const length = String(value ?? "").length;

  return (
    <div className={cx("flex flex-col gap-1.5", className)}>
      {label && (
        <label htmlFor={fieldId} className="text-sm font-medium text-fg">
          {label}
        </label>
      )}
      <textarea
        ref={ref}
        id={fieldId}
        value={value}
        maxLength={maxLength}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy}
        className={cx(
          "block w-full resize-y rounded-md border bg-canvas px-3 py-2 text-sm text-fg",
          "placeholder:text-muted",
          "focus-visible:outline-2 focus-visible:outline-accent",
          "disabled:cursor-not-allowed disabled:opacity-60",
          error ? "border-danger" : "border-border-strong",
        )}
        {...props}
      />
      {(hint || countId) && (
        <div className="flex justify-between gap-2 text-xs text-muted">
          <p id={hintId}>{hint}</p>
          {countId && (
            <p id={countId} className="ml-auto tabular-nums">
              {length} / {maxLength}
            </p>
          )}
        </div>
      )}
      {error && (
        <p id={errorId} className="text-xs font-medium text-danger">
          {error}
        </p>
      )}
    </div>
  );
}
