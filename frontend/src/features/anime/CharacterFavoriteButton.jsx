import { useState } from "react";

import { Heart } from "../../components/common/icons";
import cx from "../../utils/cx";

// Placeholder for "favorite character" (F2). The red state lives only in
// this component (lost on reload, not sent to the server). F2 replaces it.
// The hit area is extended to 44px with the after: element.
function CharacterFavoriteButton({ name }) {
  const [active, setActive] = useState(false);

  return (
    <button
      type="button"
      aria-label={`Add ${name} to favorite characters`}
      aria-pressed={active}
      onClick={() => setActive((value) => !value)}
      className={cx(
        "group absolute bottom-1 right-1 z-10 inline-flex size-6 items-center justify-center rounded-full bg-canvas transition-colors after:absolute after:-inset-2.5 hover:text-danger focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent motion-reduce:transition-none",
        active ? "text-danger" : "text-muted",
      )}
    >
      <Heart
        size={14}
        aria-hidden="true"
        className={cx(
          "transition-colors motion-reduce:transition-none",
          active ? "fill-danger" : "fill-transparent group-hover:fill-danger",
        )}
      />
    </button>
  );
}

export default CharacterFavoriteButton;
