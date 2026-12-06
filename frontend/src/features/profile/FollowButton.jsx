import { useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";

import Button from "../../components/common/Button";
import { useAuth } from "../../context/useAuth";
import { followUser, unfollowUser } from "./profileApi";
import { toActionMessage } from "./profileErrors";

function FollowButton({ profile, onChange }) {
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [pending, setPending] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const inFlight = useRef(false);

  const handleClick = async () => {
    if (!isAuthenticated) {
      navigate("/login", {
        state: { from: location.pathname + location.search },
      });
      return;
    }

    // Double-click guard: React state only updates after the next render.
    if (inFlight.current) return;

    inFlight.current = true;
    setPending(true);
    setErrorMsg("");

    try {
      const action = profile.isFollowing ? unfollowUser : followUser;
      const { isFollowing, followersCount } = await action(profile.username);

      onChange({ isFollowing, followersCount });
    } catch (error) {
      setErrorMsg(toActionMessage(error) ?? "");
    } finally {
      inFlight.current = false;
      setPending(false);
    }
  };

  return (
    <div className="flex flex-col items-stretch gap-2 sm:items-start lg:items-stretch">
      <Button
        variant={profile.isFollowing ? "secondary" : "primary"}
        loading={pending}
        aria-pressed={profile.isFollowing}
        onClick={handleClick}
        className="w-full sm:w-auto sm:min-w-32 lg:w-full"
      >
        {profile.isFollowing ? "Following" : "Follow"}
      </Button>

      {errorMsg && (
        <p role="alert" className="max-w-xs text-sm text-danger">
          {errorMsg}
        </p>
      )}
    </div>
  );
}

export default FollowButton;
