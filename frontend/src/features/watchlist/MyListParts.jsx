import cx from "../../utils/cx";

export function Poster({ src, className = "" }) {
  if (!src) {
    return (
      <div
        aria-hidden="true"
        className={cx("shrink-0 rounded-md bg-border/60", className)}
      />
    );
  }
  return (
    <img
      src={src}
      alt=""
      loading="lazy"
      className={cx("shrink-0 rounded-md object-cover", className)}
    />
  );
}

export function Progress({ current, total }) {
  const hasTotal = total > 0;
  const percent = hasTotal ? Math.min(100, (current / total) * 100) : 0;

  return (
    <div>
      <span className="text-sm tabular-nums text-fg">
        {current} / {hasTotal ? total : "?"}
      </span>
      {hasTotal && (
        <div
          aria-hidden="true"
          className="mt-1 h-1.5 overflow-hidden rounded-full bg-border"
        >
          <div
            className="h-full rounded-full bg-accent"
            style={{ width: `${percent}%` }}
          />
        </div>
      )}
    </div>
  );
}
