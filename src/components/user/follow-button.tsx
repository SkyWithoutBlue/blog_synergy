"use client";
import { useState } from "react";

export interface FollowButtonProps {
  userId: string;
  isFollowing: boolean;
}

export function FollowButton({ userId, isFollowing: initial }: FollowButtonProps) {
  const [isFollowing, setIsFollowing] = useState(initial);
  const [isLoading, setIsLoading] = useState(false);

  async function toggle() {
    setIsLoading(true);
    const res = await fetch("/api/follow", {
      method: isFollowing ? "DELETE" : "POST",
      body: JSON.stringify({ userId }),
    });
    setIsLoading(false);
    if (res.ok) setIsFollowing(!isFollowing);
  }

  return (
    <button onClick={toggle} disabled={isLoading} className={`rounded px-3 py-1 text-sm ${isFollowing ? "bg-gray-300" : "bg-black text-white"}`}>
      {isFollowing ? "Отписаться" : "Подписаться"}
    </button>
  );
}


