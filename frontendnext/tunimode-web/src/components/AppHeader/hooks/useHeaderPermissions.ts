"use client";

import { useMemo } from "react";

import { useAuth } from "@/src/context/AuthContext";

export const useHeaderPermissions = () => {
  const { user, logout } = useAuth();

  const permissions = useMemo(() => {
    const role = user?.role?.toLowerCase();
    const isAuthenticated = Boolean(user);
    const isClient = role === "client";
    const isSeller = role === "seller";
    const isAdmin = role === "admin";
    const isSupport = role === "support";
    const isAdminSupport = isAdmin || isSupport;

    return {
      user,
      logout,
      isAuthenticated,
      isClient,
      isSeller,
      isAdminSupport,
      canCreateListing: isSeller,
    };
  }, [user, logout]);

  return permissions;
};
