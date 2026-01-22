"use client";

import { useCallback, useMemo } from "react";

import { useRouter } from "next/navigation";

import { useCart } from "@/src/context/CartContext";
import DesktopHeader from "@/src/components/AppHeader/desktop/DesktopHeader";
import MobileHeader from "@/src/components/AppHeader/mobile/MobileHeader";
import NavDrawer from "@/src/components/AppHeader/drawers/NavDrawer";
import UserDrawer from "@/src/components/AppHeader/drawers/UserDrawer";
import FiltersModal from "@/src/components/AppHeader/modals/FiltersModal";
import NewListingModalWrapper from "@/src/components/AppHeader/modals/NewListingModalWrapper";
import { computeCartCount } from "@/src/components/AppHeader/domain/header";
import { useHeaderDrawers } from "@/src/components/AppHeader/hooks/useHeaderDrawers";
import { useHeaderFilters } from "@/src/components/AppHeader/hooks/useHeaderFilters";
import { useHeaderPermissions } from "@/src/components/AppHeader/hooks/useHeaderPermissions";
import { useHeaderResponsive } from "@/src/components/AppHeader/hooks/useHeaderResponsive";
import { useHeaderSearch } from "@/src/components/AppHeader/hooks/useHeaderSearch";

export default function AppHeaderContainer() {
  const router = useRouter();
  const { items: cartItems } = useCart();
  const { isDesktop } = useHeaderResponsive();
  const { query, setQuery, handleSearch } = useHeaderSearch();
  const {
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
  } = useHeaderDrawers();
  const { lastFilters, onApplyFilters, onResetFilters } = useHeaderFilters({
    query,
  });
  const {
    user,
    logout,
    isAuthenticated,
    isClient,
    isAdminSupport,
    canAccessSupportPanel,
    canCreateListing,
  } = useHeaderPermissions();

  const cartCount = useMemo(() => computeCartCount(cartItems), [cartItems]);
  const cartCountLabel = cartCount > 99 ? "99+" : String(cartCount);

  const handleLogout = useCallback(async () => {
    await logout();
    closeUserDrawer();
    router.push("/");
  }, [logout, closeUserDrawer, router]);

  return (
    <>
      {isDesktop ? (
        <DesktopHeader
          isAuthenticated={isAuthenticated}
          isClient={isClient}
          canCreateListing={canCreateListing}
          isAdminSupport={isAdminSupport}
          cartCount={cartCount}
          cartCountLabel={cartCountLabel}
          query={query}
          onQueryChange={setQuery}
          onSearch={handleSearch}
          onOpenFilters={openFilters}
          onOpenNavDrawer={openNavDrawer}
          onOpenUserDrawer={openUserDrawer}
          onOpenListingModal={openListingModal}
        />
      ) : (
        <MobileHeader
          isAuthenticated={isAuthenticated}
          isClient={isClient}
          canCreateListing={canCreateListing}
          isAdminSupport={isAdminSupport}
          cartCount={cartCount}
          cartCountLabel={cartCountLabel}
          query={query}
          onQueryChange={setQuery}
          onSearch={handleSearch}
          onOpenFilters={openFilters}
          onOpenNavDrawer={openNavDrawer}
          onOpenUserDrawer={openUserDrawer}
          onOpenListingModal={openListingModal}
        />
      )}

      <NavDrawer open={navDrawerOpen} onClose={closeNavDrawer} />

      {isAuthenticated && user && (
        <UserDrawer
          open={userDrawerOpen}
          onClose={closeUserDrawer}
          user={user}
          canCreateListing={canCreateListing}
          canAccessAdminDashboard={isAdminSupport}
          canAccessSupportPanel={canAccessSupportPanel}
          isAdminSupport={isAdminSupport}
          onLogout={handleLogout}
        />
      )}

      <FiltersModal
        open={filtersOpen}
        onClose={closeFilters}
        lastFilters={lastFilters}
        onApply={onApplyFilters}
        onReset={onResetFilters}
      />

      <NewListingModalWrapper
        open={listingModalOpen}
        onClose={closeListingModal}
      />
    </>
  );
}
