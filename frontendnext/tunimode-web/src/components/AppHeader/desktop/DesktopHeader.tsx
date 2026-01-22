"use client";

import { memo } from "react";

import Link from "next/link";

import { ArrowRightOnRectangleIcon } from "@heroicons/react/24/solid";

import DesktopActions from "@/src/components/AppHeader/desktop/DesktopActions";
import DesktopNavButton from "@/src/components/AppHeader/desktop/DesktopNavButton";
import DesktopSearchBar from "@/src/components/AppHeader/desktop/DesktopSearchBar";

type DesktopHeaderProps = {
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

function DesktopHeader({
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
}: DesktopHeaderProps) {
  return (
    <header className="relative z-50 bg-primary text-white shadow-md shadow-[#5A0F1B]/30">
      <DesktopNavButton
        onClick={onOpenNavDrawer}
        ariaLabel="Menu"
        className="absolute left-6 top-1/2 -translate-y-1/2"
      />

      {isAuthenticated && (
        <DesktopNavButton
          onClick={onOpenUserDrawer}
          ariaLabel="Menu utilisateur"
          className="absolute right-6 top-1/2 -translate-y-1/2"
        />
      )}

      <div className="max-w-9xl mx-auto px-4 py-2 pl-24 pr-24 flex items-center justify-center gap-3">
        <Link href="/" className="flex items-center">
          <img src="/tunimode_logo.svg" alt="TuniMode" className="h-8 w-auto" />
        </Link>

        <DesktopSearchBar
          query={query}
          onQueryChange={onQueryChange}
          onSearch={onSearch}
          onOpenFilters={onOpenFilters}
        />

        {isAuthenticated && (
          <DesktopActions
            isClient={isClient}
            canCreateListing={canCreateListing}
            isAdminSupport={isAdminSupport}
            cartCount={cartCount}
            cartCountLabel={cartCountLabel}
            onOpenListingModal={onOpenListingModal}
          />
        )}
      </div>

      {!isAuthenticated && (
        <Link
          href="/auth/login"
          className="absolute right-16 top-1/2 -translate-y-1/2 flex items-center gap-1 text-md !text-white transition hover:!text-white"
        >
          <ArrowRightOnRectangleIcon className="w-6 h-5" />
          <span>Se connecter</span>
        </Link>
      )}
    </header>
  );
}

export default memo(DesktopHeader);
