// No link: there is no character page yet (out of scope for F2B).
function FavoriteCharacterItem({ character }) {
  const name = character.name?.full || "Unknown";
  const image = character.image?.large;

  return (
    <li className="min-w-0">
      <div className="flex min-h-18 overflow-hidden rounded-md border border-border bg-canvas">
        <div className="h-18 w-12 shrink-0 bg-border">
          {image ? (
            <img
              src={image}
              alt=""
              width={48}
              height={72}
              loading="lazy"
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="flex h-full items-center justify-center px-1 text-center text-[10px] leading-tight text-muted">
              No image
            </div>
          )}
        </div>

        <div className="flex min-w-0 flex-1 items-center px-3 py-1.5">
          <p className="line-clamp-2 break-words text-sm font-medium text-fg">
            {name}
          </p>
        </div>
      </div>
    </li>
  );
}

export default FavoriteCharacterItem;
