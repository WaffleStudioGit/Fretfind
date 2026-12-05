"use client";

import { useEffect, useState } from "react";
import { isFollowing, syncPracticeCloud, toggleFollow } from "@/lib/practice-store";
import { useAuth } from "@/components/AuthProvider";

type Props = {
  artist: string;
};

export function FollowArtistButton({ artist }: Props) {
  const { user } = useAuth();
  const [following, setFollowing] = useState(false);

  useEffect(() => {
    setFollowing(isFollowing(artist));
  }, [artist]);

  function onToggle() {
    const next = toggleFollow(artist);
    setFollowing(next);
    syncPracticeCloud(Boolean(user));
  }

  return (
    <button
      type="button"
      className={`tool-btn tool-btn-sm print:hidden ${following ? "tool-btn-active" : ""}`}
      onClick={onToggle}
    >
      {following ? "Following artist" : "Follow artist"}
    </button>
  );
}
