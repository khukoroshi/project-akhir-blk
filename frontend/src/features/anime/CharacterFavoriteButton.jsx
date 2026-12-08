import { useEffect, useId, useRef, useState } from "react";

import { Heart } from "../../components/common/icons";

const HIDE_AFTER_MS = 2000;

// Placeholder for "favorite character" (F2). Shows "Coming soon" on hover,
// focus, and tap. The hit area is extended to 44px with the after: element.
function CharacterFavoriteButton({ name }) {
  const tooltipId = useId();
  const [open, setOpen] = useState(false);
  const timer = useRef(null);

  useEffect(() => () => clearTimeout(timer.current), []);

  const show = () => setOpen(true);
  const hide = () => {
    clearTimeout(timer.current);
    setOpen(false);
  };
  const handleClick = () => {
    clearTimeout(timer.current);
    setOpen(true);
    timer.current = setTimeout(() => setOpen(false), HIDE_AFTER_MS);
  };

  return (
    <span
      className="absolute bottom-1 right-1 z-10"
      onMouseEnter={show}
      onMouseLeave={hide}
    >
      <button
        type="button"
        aria-label={`Add ${name} to favorite characters`}
        aria-describedby={open ? tooltipId : undefined}
        onClick={handleClick}
        onFocus={show}
        onBlur={hide}
        className="relative inline-flex size-6 items-center justify-center rounded-full border border-border bg-canvas/90 text-muted transition-colors after:absolute after:-inset-2.5 hover:text-danger focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent motion-reduce:transition-none"
      >
        <Heart size={12} aria-hidden="true" />
      </button>
      {open && (
        <span
          id={tooltipId}
          role="tooltip"
          className="pointer-events-none absolute left-full top-1/2 z-20 ml-2 -translate-y-1/2 whitespace-nowrap rounded-md border border-border bg-fg px-2 py-1 text-xs font-medium text-canvas"
        >
          Coming soon
        </span>
      )}
    </span>
  );
}

export default CharacterFavoriteButton;
