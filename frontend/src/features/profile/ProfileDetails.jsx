import { Link } from "react-router-dom";

import { ListVideo } from "../../components/common/icons";
import { LINK_BUTTON_SECONDARY } from "../../components/common/linkButtonClasses";
import cx from "../../utils/cx";
import { formatIsoDate } from "../../utils/formatDate";
import ComingSoonButton from "../anime/ComingSoonButton";

function ProfileDetails({ profile }) {
  const joined = formatIsoDate(profile.joinedAt);

  return (
    <div className="space-y-4">
      {/* User text: always plain text. */}
      {profile.bio ? (
        <p className="whitespace-pre-line wrap-break-word text-fg">
          {profile.bio}
        </p>
      ) : (
        <p className="text-sm italic text-muted">No bio yet.</p>
      )}

      <dl className="flex flex-wrap gap-x-6 gap-y-1 text-sm">
        <div className="flex gap-1.5">
          <dt className="text-muted">Followers</dt>
          <dd
            aria-live="polite"
            aria-atomic="true"
            className="font-semibold text-fg"
          >
            {profile.followersCount}
          </dd>
        </div>
        <div className="flex gap-1.5">
          <dt className="text-muted">Following</dt>
          <dd className="font-semibold text-fg">{profile.followingCount}</dd>
        </div>
      </dl>

      {joined !== "-" && (
        <p className="text-sm text-muted">
          Joined <time dateTime={profile.joinedAt}>{joined}</time>
        </p>
      )}

      <div className="flex w-full sm:max-w-xs lg:max-w-none">
        {profile.isSelf ? (
          <Link
            to="/myList"
            className={cx(LINK_BUTTON_SECONDARY, "w-full gap-2")}
          >
            <ListVideo size={18} aria-hidden="true" />
            Anime List
          </Link>
        ) : (
          <ComingSoonButton label="Anime list" variant="secondary">
            <ListVideo size={18} aria-hidden="true" />
            Anime List
          </ComingSoonButton>
        )}
      </div>
    </div>
  );
}

export default ProfileDetails;
