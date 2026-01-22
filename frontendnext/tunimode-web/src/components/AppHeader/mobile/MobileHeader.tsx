"use client";

import { memo } from "react";

import Link from "next/link";

import MobileActions from "@/src/components/AppHeader/mobile/MobileActions";
import MobileSearchBar from "@/src/components/AppHeader/mobile/MobileSearchBar";

const HamburgerIcon = () => (
  <div className="flex flex-col items-center gap-[3px] text-current">
    <span className="block w-6 h-[2px] bg-current rounded-full" />
    <span className="block w-6 h-[2px] bg-current rounded-full" />
    <span className="block w-6 h-[2px] bg-current rounded-full" />
  </div>
);

type MobileHeaderProps = {
  isAuthenticated: boolean;
  isClient: boolean;
  canCreateListing: boolean;
  isAdminSupport: boolean;
  cartCount: number;
  cartCountLabel: string;
  query: string;
  onQueryChange: (value: string) => void;
  onSearch: () => void;
  onOpenFilters: () => void;
  onOpenNavDrawer: () => void;
  onOpenUserDrawer: () => void;
  onOpenListingModal: () => void;
};

function MobileHeader({
  isAuthenticated,
  isClient,
  canCreateListing,
  isAdminSupport,
  cartCount,
  cartCountLabel,
  query,
  onQueryChange,
  onSearch,
  onOpenFilters,
  onOpenNavDrawer,
  onOpenUserDrawer,
  onOpenListingModal,
}: MobileHeaderProps) {
  return (
    <header className="relative z-50 bg-primary text-white">
      <div className="flex items-center px-4 py-2">
        <button
          onClick={onOpenNavDrawer}
          aria-label="Menu"
          className="p-2 hover:opacity-70 transition mr-2"
        >
          <HamburgerIcon />
        </button>

        <Link href="/" className="flex items-center">
          <img src="/tunimode_logo.svg" alt="TuniMode" className="h-6 w-auto" />
        </Link>

        <div className="ml-auto flex items-center gap-1">
          <MobileActions
            isAuthenticated={isAuthenticated}
            isClient={isClient}
            canCreateListing={canCreateListing}
            isAdminSupport={isAdminSupport}
            cartCount={cartCount}
            cartCountLabel={cartCountLabel}
            onOpenUserDrawer={onOpenUserDrawer}
            onOpenListingModal={onOpenListingModal}
          />
        </div>
      </div>

      <div className="px-4 pb-3">
        <MobileSearchBar
          query={query}
          onQueryChange={onQueryChange}
          onSearch={onSearch}
          onOpenFilters={onOpenFilters}
        />
      </div>
    </header>
  );
}

export default memo(MobileHeader);
