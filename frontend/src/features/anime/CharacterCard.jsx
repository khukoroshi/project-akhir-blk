import cx from "../../utils/cx";
import CharacterFavoriteButton from "./CharacterFavoriteButton";

const ROLE_LABELS = {
  MAIN: "Main",
  SUPPORTING: "Supporting",
  BACKGROUND: "Background",
};

// Fills its `relative` parent. The parent sets the size.
function Portrait({ src }) {
  return (
    <div className="absolute inset-0 overflow-hidden bg-subtle">
      {src ? (
        <img
          src={src}
          alt=""
          loading="lazy"
          decoding="async"
          className="size-full object-cover"
        />
      ) : (
        <span className="flex size-full items-center justify-center px-1 text-center text-[10px] leading-tight text-muted">
          No image
        </span>
      )}
    </div>
  );
}

// compactOnPhone: below sm, voice actors become one "Voice: name" line
// and their photos are hidden. From sm: all Japanese voice actors, stacked.
function CharacterCard({ character, compactOnPhone = false }) {
  const name = character.name?.full ?? "Unknown";
  const voiceActors = character.voiceActors ?? [];
  const voiceNames = voiceActors
    .map((actor) => actor.name?.full ?? "Unknown")
    .join(", ");

  return (
    <li className="flex min-h-20 overflow-hidden rounded-md border border-border bg-canvas">
      <div className="relative w-14 shrink-0">
        <Portrait src={character.image?.large} />
        <CharacterFavoriteButton externalId={character.id} name={name} />
      </div>

      <div className="flex min-w-0 flex-1 flex-col justify-between gap-1 p-2">
        <p className="line-clamp-2 wrap-break-word text-sm font-medium text-fg">
          {name}
        </p>
        <div className="space-y-0.5">
          <p className="text-xs text-muted">
            <span className="sr-only">Role: </span>
            {ROLE_LABELS[character.role] ?? "Background"}
          </p>
          {compactOnPhone && voiceNames && (
            <p className="wrap-break-word text-xs text-muted sm:hidden">
              Voice: {voiceNames}
            </p>
          )}
        </div>
      </div>

      {voiceActors.length > 0 && (
        <ul
          className={cx(
            "min-w-0 flex-1 flex-col divide-y divide-border",
            compactOnPhone ? "hidden sm:flex" : "flex",
          )}
        >
          {voiceActors.map((actor) => (
            <li key={actor.id} className="flex min-h-12 flex-1">
              <div className="flex min-w-0 flex-1 flex-col items-end justify-between gap-1 p-2 text-right">
                <p className="line-clamp-2 wrap-break-word text-sm text-fg">
                  <span className="sr-only">Voice actor: </span>
                  {actor.name?.full ?? "Unknown"}
                </p>
                <p className="text-xs text-muted">Japanese</p>
              </div>
              <div className="relative w-10 shrink-0">
                <Portrait src={actor.image?.large} />
              </div>
            </li>
          ))}
        </ul>
      )}
    </li>
  );
}

export default CharacterCard;
