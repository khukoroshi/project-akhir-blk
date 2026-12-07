import { Link } from "react-router-dom";

import { ListVideo } from "../../components/common/icons";
import { LINK_BUTTON_SECONDARY } from "../../components/common/linkButtonClasses";
import cx from "../../utils/cx";
import ComingSoonButton from "../anime/ComingSoonButton";
import FollowButton from "./FollowButton";

// Phone: two buttons side by side. Tablet: stacked in the free right column.
// Laptop: stacked, full sidebar width.
function ProfileActions({ profile, onProfileChange }) {
  return (
    <div className="grid grid-cols-2 items-start gap-2 sm:w-44 sm:grid-cols-1 lg:w-full">
      {profile.isSelf ? (
        <Link
          to="/profile/edit"
          className={cx(LINK_BUTTON_SECONDARY, "w-full")}
        >
          Edit profile
        </Link>
      ) : (
        <FollowButton profile={profile} onChange={onProfileChange} />
      )}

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
  );
}

export default ProfileActions;
