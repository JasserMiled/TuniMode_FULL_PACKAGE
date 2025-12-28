"use client";

import { useEffect, useState } from "react";
import { authClient } from "@/src/services/authClient";
import { User } from "@/src/models/User";

type UseUserProfileOptions = {
  userId: number;
  enabled?: boolean;
  validateId?: boolean;
};

export default function useUserProfile({
  userId,
  enabled = true,
  validateId = false,
}: UseUserProfileOptions) {
  const [profile, setProfile] = useState<User | null>(null);

  useEffect(() => {
    if (!enabled) return;
    if (validateId && (!Number.isInteger(userId) || userId <= 0)) return;

    let isActive = true;

    authClient.fetchUserProfile(userId).then((data) => {
      if (!isActive) return;
      setProfile(data);
    });

    return () => {
      isActive = false;
    };
  }, [enabled, userId, validateId]);

  return profile;
}
