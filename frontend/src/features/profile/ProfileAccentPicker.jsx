import { Check } from "../../components/common/icons";
import cx from "../../utils/cx";
import { PROFILE_ACCENTS } from "./profileAccents";

// "default" uses the global accent token directly. Inheriting
// --profile-accent here would show whatever the page root has set.
function Swatch({ accentKey }) {
  return (
    <span
      aria-hidden="true"
      data-accent={accentKey === "default" ? undefined : accentKey}
      className={cx(
        "size-5 shrink-0 rounded-full border border-border-strong",
        accentKey === "default" ? "bg-accent-emphasis" : "bg-profile-accent",
      )}
    />
  );
}

// Native radios: Tab enters the group, arrow keys move the selection.
function ProfileAccentPicker({ value, onChange }) {
  return (
    <fieldset className="min-w-0">
      <legend className="text-sm font-medium text-fg">Accent color</legend>
      <p id="accent-hint" className="mt-1 text-sm text-muted">
        Colors your profile banner. Everyone who visits your profile sees it.
      </p>

      <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3">
        {PROFILE_ACCENTS.map(({ key, label }) => {
          const selected = value === key;

          return (
            <label key={key} className="block cursor-pointer">
              <input
                type="radio"
                name="accent"
                value={key}
                checked={selected}
                onChange={() => onChange(key)}
                aria-describedby="accent-hint"
                className="peer sr-only"
              />
              <span
                className={cx(
                  "flex min-h-11 items-center gap-3 rounded-md border bg-canvas px-3 text-sm text-fg",
                  "transition-colors motion-reduce:transition-none",
                  "peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-accent",
                  "peer-disabled:cursor-not-allowed peer-disabled:opacity-60",
                  selected
                    ? "border-accent ring-2 ring-accent"
                    : "border-border-strong hover:bg-border/40",
                )}
              >
                <Swatch accentKey={key} />
                {label}
                {selected && (
                  <Check
                    size={16}
                    aria-hidden="true"
                    className="ml-auto text-accent"
                  />
                )}
              </span>
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}

export default ProfileAccentPicker;
