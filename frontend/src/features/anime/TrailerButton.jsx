import { useRef, useState } from "react";

import { ExternalLink, Play } from "../../components/common/icons";
import Modal from "../../components/common/Modal";
import { LINK_BUTTON_SECONDARY } from "../../components/common/linkButtonClasses";
import { getTrailerSource } from "./trailerSource";

// Icon button that opens the trailer in a modal. On hover or keyboard focus a
// card with the thumbnail shows above the poster controls (decoration only).
// The parent row must be `relative` (the card is positioned from it).
function TrailerButton({ site, videoId, thumbnail, title }) {
  const [open, setOpen] = useState(false);
  const buttonRef = useRef(null);
  const source = getTrailerSource(site, videoId);

  if (!source) return null;

  const handleClose = () => {
    setOpen(false);
    // Safari does not focus buttons on click, so restore focus ourselves.
    buttonRef.current?.focus();
  };

  return (
    <span className="group flex-1">
      <button
        ref={buttonRef}
        type="button"
        aria-label="Watch trailer"
        aria-haspopup="dialog"
        onClick={() => setOpen(true)}
        className="flex h-11 w-full items-center justify-center rounded-md border border-danger text-danger transition-colors hover:bg-subtle focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent motion-reduce:transition-none"
      >
        <Play size={18} aria-hidden="true" />
      </button>

      {thumbnail && (
        <span
          aria-hidden="true"
          className="pointer-events-none invisible absolute bottom-full left-1/2 z-30 mb-3 block w-60 -translate-x-1/2 rounded-lg border border-border-strong bg-canvas p-2 opacity-0 shadow-lg transition-opacity group-hover:visible group-hover:opacity-100 group-has-focus-visible:visible group-has-focus-visible:opacity-100 motion-reduce:transition-none"
        >
          <span className="mb-2 flex items-center gap-1.5 text-xs font-medium text-fg">
            <Play size={12} aria-hidden="true" />
            Trailer preview
          </span>
          <img
            src={thumbnail}
            alt=""
            loading="lazy"
            decoding="async"
            referrerPolicy="no-referrer"
            className="aspect-video w-full rounded-md object-cover"
          />
          <span className="mt-2 block text-xs text-muted">
            Click to play the trailer
          </span>
        </span>
      )}

      {/* Modal renders nothing while closed, so the iframe only exists when open */}
      <Modal
        open={open}
        onClose={handleClose}
        title="Trailer"
        size="xl"
        footer={
          <a
            href={source.watchUrl}
            target="_blank"
            rel="noopener noreferrer"
            className={`${LINK_BUTTON_SECONDARY} gap-2`}
          >
            Watch on {source.label}
            <ExternalLink size={16} aria-hidden="true" />
            <span className="sr-only">(opens in a new tab)</span>
          </a>
        }
      >
        <div className="aspect-video w-full overflow-hidden rounded-md border border-border bg-subtle">
          <iframe
            src={source.embedUrl}
            title={title}
            allow="fullscreen; picture-in-picture; encrypted-media"
            allowFullScreen
            referrerPolicy="strict-origin-when-cross-origin"
            className="size-full border-0"
          />
        </div>
        <p className="mt-3 text-sm text-muted">
          If the video doesn&rsquo;t play, open it on {source.label}.
        </p>
      </Modal>
    </span>
  );
}

export default TrailerButton;
