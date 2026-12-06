import { Link } from "react-router-dom";

import Badge from "../../components/common/Badge";
import { LINK_BUTTON_SECONDARY } from "../../components/common/linkButtonClasses";
import cx from "../../utils/cx";
import FollowButton from "./FollowButton";

function ProfileIdentity({ profile, onProfileChange }) {
  return (
    <div>
      <h1 className="wrap-break-word text-2xl font-semibold leading-tight text-fg">
        {profile.displayName}
      </h1>
      <p className="wrap-break-word text-base text-muted">
        @{profile.username}
      </p>

      {(profile.isPrivate || profile.isSelf) && (
        <div className="mt-2 flex flex-wrap gap-2">
          {profile.isPrivate && <Badge>Private</Badge>}
          {profile.isSelf && <Badge tone="accent">This is your profile</Badge>}
        </div>
      )}

      <div className="mt-4">
        {profile.isSelf ? (
          <Link
            to="/profile/edit"
            className={cx(
              LINK_BUTTON_SECONDARY,
              "w-full sm:w-auto sm:min-w-32 lg:w-full",
            )}
          >
            Edit profile
          </Link>
        ) : (
          <FollowButton profile={profile} onChange={onProfileChange} />
        )}
      </div>
    </div>
  );
}

export default ProfileIdentity;
