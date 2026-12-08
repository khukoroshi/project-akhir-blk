import CharacterFavoriteButton from "./CharacterFavoriteButton";

const ROLE_LABELS = {
  MAIN: "Main",
  SUPPORTING: "Supporting",
  BACKGROUND: "Background",
};

// Fills its `relative` parent. The parent sets the width.
function Portrait({ src, roundedClass }) {
  return (
    <div
      className={`absolute inset-0 overflow-hidden bg-subtle ${roundedClass}`}
    >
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

function CharacterCard({ character }) {
  const name = character.name?.full ?? "Unknown";
  // Only the first Japanese voice actor is shown.
  const voiceActor = character.voiceActors?.[0] ?? null;

  return (
    <li className="flex min-h-20 rounded-md border border-border bg-canvas">
      <div className="relative w-14 shrink-0">
        <Portrait src={character.image?.large} roundedClass="rounded-l-[5px]" />
        <CharacterFavoriteButton name={name} />
      </div>

      <div className="flex min-w-0 flex-1 flex-col justify-between gap-1 p-2">
        <p className="line-clamp-2 wrap-break-word text-sm font-medium text-fg">
          {name}
        </p>
        <p className="text-xs text-muted">
          <span className="sr-only">Role: </span>
          {ROLE_LABELS[character.role] ?? "Background"}
        </p>
      </div>

      {voiceActor && (
        <>
          <div className="flex min-w-0 flex-1 flex-col items-end justify-between gap-1 p-2 text-right">
            <p className="line-clamp-2 wrap-break-word text-sm text-fg">
              <span className="sr-only">Voice actor: </span>
              {voiceActor.name?.full ?? "Unknown"}
            </p>
            <p className="text-xs text-muted">Japanese</p>
          </div>
          <div className="relative w-10 shrink-0">
            <Portrait
              src={voiceActor.image?.large}
              roundedClass="rounded-r-[5px]"
            />
          </div>
        </>
      )}
    </li>
  );
}

export default CharacterCard;
