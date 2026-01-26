import type { User } from "@/src/models/User";

export const isClientUser = (user: User | null | undefined) => {
  return user?.role?.toLowerCase() === "client";
};
