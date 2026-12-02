import { useId } from "react";
import cx from "../../utils/cx";
import { Minus, Plus } from "./icons";

const STEP_BUTTON =
  "inline-flex w-11 shrink-0 items-center justify-center text-muted transition-colors " +
  "hover:bg-border/40 hover:text-fg motion-reduce:transition-none " +
  "focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent " +
  "disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-transparent lg:w-9";

const round = (n) => Math.round(n * 100) / 100;

export default function NumberStepper({
  label,
  hint,
  error,
  id,
  className = "",
  value,
  onChange,
  min,
  max,
  step = 1,
  allowEmpty = false,
  suffix,
  inputMode,
  placeholder,
  disabled = false,
  decreaseLabel = "Decrease",
  increaseLabel = "Increase",
  "aria-describedby": ariaDescribedBy,
  ...props
}) {
  const autoId = useId();
  const inputId = id ?? autoId;
  const hintId = hint ? `${inputId}-hint` : undefined;
  const errorId = error ? `${inputId}-error` : undefined;
  const suffixId = suffix ? `${inputId}-suffix` : undefined;
  const describedBy =
    [ariaDescribedBy, suffixId, hintId, errorId].filter(Boolean).join(" ") ||
    undefined;

  const decimal = !Number.isInteger(step);
  const text = value === null || value === undefined ? "" : String(value);
  const parsed = text === "" ? null : Number(text);
  const current = Number.isFinite(parsed) ? parsed : null;
  const lo = min ?? 0;
  const hi = max ?? Infinity;

  const canDecrease =
    !disabled && current !== null && (allowEmpty || current > lo);
  const canIncrease = !disabled && (current === null || current < hi);

  const commit = (n) => onChange(String(round(Math.min(hi, Math.max(lo, n)))));

  const decrease = () => {
    if (current === null) return;
    if (allowEmpty && current <= lo) {
      onChange("");
      return;
    }
    commit(current - step);
  };

  const increase = () => commit(current === null ? lo : current + step);

  const handleInput = (event) => {
    const raw = event.target.value.replace(",", ".");
    const pattern = decimal ? /^\d*\.?\d*$/ : /^\d*$/;
    if (pattern.test(raw)) onChange(raw);
  };

  const handleKeyDown = (event) => {
    if (event.key === "ArrowUp") {
      event.preventDefault();
      if (canIncrease) increase();
    } else if (event.key === "ArrowDown") {
      event.preventDefault();
      if (canDecrease) decrease();
    }
  };

  return (
    <div className={cx("flex flex-col gap-1.5", className)}>
      {label && (
        <label htmlFor={inputId} className="text-sm font-medium text-fg">
          {label}
        </label>
      )}
      <div
        className={cx(
          "flex min-h-11 items-stretch overflow-hidden rounded-md border bg-canvas lg:min-h-9",
          "has-[input:focus-visible]:outline-2 has-[input:focus-visible]:outline-accent",
          error ? "border-danger" : "border-border-strong",
          disabled ? "opacity-60" : "",
        )}
      >
        <button
          type="button"
          aria-label={decreaseLabel}
          onClick={decrease}
          disabled={!canDecrease}
          className={cx(STEP_BUTTON, "border-r border-border")}
        >
          <Minus size={16} aria-hidden="true" />
        </button>
        <input
          id={inputId}
          type="text"
          inputMode={inputMode ?? (decimal ? "decimal" : "numeric")}
          autoComplete="off"
          value={text}
          placeholder={placeholder}
          disabled={disabled}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          onChange={handleInput}
          onKeyDown={handleKeyDown}
          className={cx(
            "min-w-0 flex-1 bg-transparent px-2 text-sm text-fg outline-none placeholder:text-muted disabled:cursor-not-allowed",
            suffix ? "text-right" : "text-center",
          )}
          {...props}
        />
        {suffix && (
          <span
            id={suffixId}
            className="flex items-center pr-2 text-sm text-muted"
          >
            {suffix}
          </span>
        )}
        <button
          type="button"
          aria-label={increaseLabel}
          onClick={increase}
          disabled={!canIncrease}
          className={cx(STEP_BUTTON, "border-l border-border")}
        >
          <Plus size={16} aria-hidden="true" />
        </button>
      </div>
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
