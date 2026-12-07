import Badge from "../../components/common/Badge";

function ProfileIdentity({ profile }) {
  return (
    <div>
      <h1 className="wrap-break-word text-xl font-semibold leading-tight text-fg sm:text-2xl">
        {profile.displayName}
      </h1>

      {/* Bungkus username dan badge dengan flex agar sejajar secara horizontal */}
      <div className="mt-1 flex flex-wrap items-center gap-2">
        <p className="wrap-break-word text-sm text-muted sm:text-base">
          @{profile.username}
        </p>

        {(profile.isPrivate || profile.isSelf) && (
          <div className="flex flex-wrap gap-2">
            {profile.isPrivate && <Badge>Private</Badge>}
            {profile.isSelf && (
              <Badge tone="accent">This is your profile</Badge>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default ProfileIdentity;
