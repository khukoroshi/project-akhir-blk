import { useId } from "react";
import cx from "../../utils/cx";

export default function Select({
  label,
  hint,
  error,
  id,
  className = "",
  children,
  "aria-describedby": ariaDescribedBy,
  ref,
  ...props
}) {
  const autoId = useId();
  const selectId = id ?? autoId;
  const hintId = hint ? `${selectId}-hint` : undefined;
  const errorId = error ? `${selectId}-error` : undefined;
  const describedBy =
    [ariaDescribedBy, hintId, errorId].filter(Boolean).join(" ") || undefined;

  return (
    <div className={cx("flex flex-col gap-1.5", className)}>
      {label && (
        <label htmlFor={selectId} className="text-sm font-medium text-fg">
          {label}
        </label>
      )}
      <select
        ref={ref}
        id={selectId}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy}
        className={cx(
          "block min-h-11 w-full rounded-md border bg-canvas px-3 text-sm text-fg lg:min-h-9",
          "focus-visible:outline-2 focus-visible:outline-accent",
          "disabled:cursor-not-allowed disabled:opacity-60",
          error ? "border-danger" : "border-border-strong",
        )}
        {...props}
      >
        {children}
      </select>
      {hint && (
        <p id={hintId} className="text-xs text-muted">
          {hint}
        </p>
      )}
      {error && (
        <p id={errorId} className="text-xs font-medium text-danger">
          {error}
        </p>
      )}
    </div>
  );
}
