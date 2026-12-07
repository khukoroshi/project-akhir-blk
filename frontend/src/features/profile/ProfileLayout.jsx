import cx from "../../utils/cx";
import { toAccentKey } from "./profileAccents";

/*
 * One grid, three layouts (the banner exists once in the DOM):
 * - <640px: avatar | identity on one row, then actions, details, content.
 * - sm: avatar | identity | actions on one row (actions in the free
 *   right column), then details and content full width.
 * - lg: GitHub style. Left column = avatar, identity, actions, details.
 *   Right column = banner, then main content.
 * The accent is set only here, on the page root.
 */
function ProfileLayout({
  accent,
  banner,
  avatar,
  identity,
  actions,
  details,
  children,
  className = "",
  ...props
}) {
  return (
    <div
      data-accent={accent === undefined ? undefined : toAccentKey(accent)}
      className={cx(
        "grid grid-cols-[auto_minmax(0,1fr)] gap-x-4 gap-y-4",
        "sm:grid-cols-[auto_minmax(0,1fr)_auto] sm:gap-x-6",
        "lg:grid-cols-[18rem_minmax(0,1fr)] lg:grid-rows-[auto_auto_auto_1fr] lg:gap-x-8",
        className,
      )}
      {...props}
    >
      <div className="col-span-2 h-32 sm:col-span-3 sm:h-44 lg:col-span-1 lg:col-start-2 lg:row-start-1 lg:h-auto">
        {banner}
      </div>

      <div className="-mt-14 sm:-mt-20 lg:col-start-1 lg:row-start-1 lg:mt-0 lg:self-start">
        <div className="relative z-10 w-fit rounded-full bg-canvas p-1 lg:p-0">
          {avatar}
        </div>
      </div>

      <div className="min-w-0 pt-1 sm:pt-3 lg:col-start-1 lg:row-start-2 lg:pt-0">
        {identity}
      </div>

      <div className="col-span-2 min-w-0 sm:col-span-1 sm:pt-3 lg:col-start-1 lg:row-start-3 lg:pt-0">
        {actions}
      </div>

      <div className="col-span-2 min-w-0 sm:col-span-3 lg:col-span-1 lg:col-start-1 lg:row-start-4">
        {details}
      </div>

      <div className="col-span-2 min-w-0 sm:col-span-3 lg:col-span-1 lg:col-start-2 lg:row-span-3 lg:row-start-2">
        {children}
      </div>
    </div>
  );
}

export default ProfileLayout;
