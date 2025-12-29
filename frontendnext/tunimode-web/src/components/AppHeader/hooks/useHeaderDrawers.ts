"use client";

import { useCallback, useState } from "react";

export const useHeaderDrawers = () => {
  const [navDrawerOpen, setNavDrawerOpen] = useState(false);
  const [userDrawerOpen, setUserDrawerOpen] = useState(false);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [listingModalOpen, setListingModalOpen] = useState(false);

  const openNavDrawer = useCallback(() => setNavDrawerOpen(true), []);
  const closeNavDrawer = useCallback(() => setNavDrawerOpen(false), []);

  const openUserDrawer = useCallback(() => setUserDrawerOpen(true), []);
  const closeUserDrawer = useCallback(() => setUserDrawerOpen(false), []);

  const openFilters = useCallback(() => setFiltersOpen(true), []);
  const closeFilters = useCallback(() => setFiltersOpen(false), []);

  const openListingModal = useCallback(() => setListingModalOpen(true), []);
  const closeListingModal = useCallback(() => setListingModalOpen(false), []);

  return {
    navDrawerOpen,
    userDrawerOpen,
    filtersOpen,
    listingModalOpen,
    openNavDrawer,
    closeNavDrawer,
    openUserDrawer,
    closeUserDrawer,
    openFilters,
    closeFilters,
    openListingModal,
    closeListingModal,
  };
};
