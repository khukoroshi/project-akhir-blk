import { formatIsoDate } from "../../utils/formatDate";

function ProfileDetails({ profile }) {
  const joined = formatIsoDate(profile.joinedAt);

  return (
    <div className="space-y-4">
      <dl className="flex flex-wrap justify-center lg:justify-center md:justify-start gap-x-6 gap-y-1 text-sm">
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

      {/* User text: always plain text. */}
      {profile.bio ? (
        <p className="whitespace-pre-line wrap-break-word text-fg">
          {profile.bio}
        </p>
      ) : (
        <p className="text-sm italic text-muted">No bio yet.</p>
      )}

      {joined !== "-" && (
        <p className="text-sm text-muted">
          Joined <time dateTime={profile.joinedAt}>{joined}</time>
        </p>
      )}
    </div>
  );
}

export default ProfileDetails;
