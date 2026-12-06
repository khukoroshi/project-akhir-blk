import cx from "../../utils/cx";
import { toAccentKey } from "./profileAccents";

/*
 * One grid, three layouts (the banner exists once in the DOM):
 * - <640px: one column, everything stacked.
 * - sm: avatar overlaps the banner, identity sits to its right.
 * - lg: GitHub style. Left column = avatar, identity, details.
 *   Right column = banner, then main content.
 * The accent is set only here, on the page root.
 */
function ProfileLayout({
  accent,
  banner,
  avatar,
  identity,
  details,
  children,
  className = "",
  ...props
}) {
  return (
    <div
      data-accent={accent === undefined ? undefined : toAccentKey(accent)}
      className={cx(
        "grid grid-cols-[minmax(0,1fr)] gap-x-6 gap-y-4",
        "sm:grid-cols-[auto_minmax(0,1fr)]",
        "lg:grid-cols-[18rem_minmax(0,1fr)] lg:gap-x-8",
        className,
      )}
      {...props}
    >
      <div className="h-32 sm:col-span-2 sm:h-44 lg:col-span-1 lg:col-start-2 lg:row-start-1 lg:h-auto">
        {banner}
      </div>

      <div className="-mt-14 sm:-mt-16 lg:col-start-1 lg:row-start-1 lg:mt-0 lg:self-start">
        <div className="relative z-10 w-fit rounded-full bg-canvas p-1 lg:p-0">
          {avatar}
        </div>
      </div>

      <div className="min-w-0 sm:pt-3 lg:col-start-1 lg:row-start-2 lg:pt-0">
        {identity}
      </div>

      <div className="min-w-0 sm:col-span-2 lg:col-span-1 lg:col-start-1 lg:row-start-3">
        {details}
      </div>

      <div className="min-w-0 sm:col-span-2 lg:col-span-1 lg:col-start-2 lg:row-span-2 lg:row-start-2">
        {children}
      </div>
    </div>
  );
}

export default ProfileLayout;
