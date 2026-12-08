import { Play } from "../../components/common/icons";

// Icon link to the trailer. On hover or keyboard focus a dialog-style card
// with the thumbnail shows above the poster controls. The card is decoration
// only: the link works without it, so touch screens still open the trailer
// on tap. The parent row must be `relative` (the card is positioned from it).
function TrailerButton({ url, thumbnail, siteLabel }) {
  return (
    <span className="group flex-1">
      <a
        href={url}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Watch trailer (opens in a new tab)"
        className="flex h-11 w-full items-center justify-center rounded-md border border-danger text-danger transition-colors hover:bg-subtle focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent motion-reduce:transition-none"
      >
        <Play size={18} aria-hidden="true" />
      </a>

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
            Click to watch on {siteLabel}
          </span>
        </span>
      )}
    </span>
  );
}

export default TrailerButton;
