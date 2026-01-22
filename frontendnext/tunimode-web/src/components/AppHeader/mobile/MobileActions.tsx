"use client";

import { memo } from "react";

import Link from "next/link";

import {
  MdAddBox,
  MdDashboard,
  MdFavorite,
  MdManageAccounts,
  MdShoppingBag,
  MdShoppingCart,
} from "react-icons/md";
import { ArrowRightOnRectangleIcon } from "@heroicons/react/24/solid";

const HamburgerIcon = () => (
  <div className="flex flex-col items-center gap-[3px] text-current">
    <span className="block w-6 h-[2px] bg-current rounded-full" />
    <span className="block w-6 h-[2px] bg-current rounded-full" />
    <span className="block w-6 h-[2px] bg-current rounded-full" />
  </div>
);

type MobileActionsProps = {
  isAuthenticated: boolean;
  isClient: boolean;
  canCreateListing: boolean;
  isAdminSupport: boolean;
  cartCount: number;
  cartCountLabel: string;
  onOpenUserDrawer: () => void;
  onOpenListingModal: () => void;
};

function MobileActions({
  isAuthenticated,
  isClient,
  canCreateListing,
  isAdminSupport,
  cartCount,
  cartCountLabel,
  onOpenUserDrawer,
  onOpenListingModal,
}: MobileActionsProps) {
  if (!isAuthenticated) {
    return (
      <Link
        href="/auth/login"
        className="flex items-center gap-1 px-2 text-sm font-medium !text-white"
      >
        <ArrowRightOnRectangleIcon className="w-5 h-5" />
        <span>Se connecter</span>
      </Link>
    );
  }

  return (
    <>
      {isAdminSupport ? (
        <>
          <Link
            href="/dashboard/admin"
            className="flex items-center gap-1 rounded-md px-2 py-1 text-xs font-semibold text-white hover:bg-[#4A121A]"
          >
            <MdDashboard className="text-base" />
            <span>Tableau de bord</span>
          </Link>
          <Link
            href="/dashboard/gestion"
            className="flex items-center gap-1 rounded-md px-2 py-1 text-xs font-semibold text-white hover:bg-[#4A121A]"
          >
            <MdManageAccounts className="text-base" />
            <span>Gestion</span>
          </Link>
        </>
      ) : (
        <Link
          href="/favorites"
          className="w-10 h-10 flex items-center justify-center rounded-md hover:bg-[#4A121A]"
        >
          <MdFavorite className="text-xl text-white" />
        </Link>
      )}

      {isClient && (
        <Link
          href="/cart"
          className="relative w-10 h-10 flex items-center justify-center rounded-md hover:bg-[#4A121A]"
        >
          <MdShoppingCart className="text-xl text-white" />
          {cartCount > 0 && (
            <span className="absolute -top-0.5 -right-0.5 rounded-full bg-[#FFC107] px-1.5 py-0.5 text-[10px] font-semibold text-[#4A121A]">
              {cartCountLabel}
            </span>
          )}
        </Link>
      )}

      {!isAdminSupport && (
        <Link
          href="/orders"
          className="w-10 h-10 flex items-center justify-center rounded-md hover:bg-[#4A121A]"
        >
          <MdShoppingBag className="text-xl text-white" />
        </Link>
      )}

      {canCreateListing && (
        <button
          onClick={onOpenListingModal}
          aria-label="Ajouter un article"
          className="w-10 h-10 flex items-center justify-center rounded-md hover:bg-[#4A121A]"
        >
          <MdAddBox className="text-xl text-white" />
        </button>
      )}

      <button
        onClick={onOpenUserDrawer}
        aria-label="Menu utilisateur"
        className="p-2 hover:opacity-70 transition"
      >
        <HamburgerIcon />
      </button>
    </>
  );
}

export default memo(MobileActions);
