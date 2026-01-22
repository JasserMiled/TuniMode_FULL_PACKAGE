"use client";

import { memo } from "react";

import Link from "next/link";

import {
  MdAdd,
  MdDashboard,
  MdFavorite,
  MdManageAccounts,
  MdShoppingBag,
  MdShoppingCart,
} from "react-icons/md";

type DesktopActionsProps = {
  isClient: boolean;
  canCreateListing: boolean;
  isAdminSupport: boolean;
  cartCount: number;
  cartCountLabel: string;
  onOpenListingModal: () => void;
};

function DesktopActions({
  isClient,
  canCreateListing,
  isAdminSupport,
  cartCount,
  cartCountLabel,
  onOpenListingModal,
}: DesktopActionsProps) {
  return (
    <div className="flex items-center rounded-md px-3">
      {isAdminSupport ? (
        <>
          <Link
            href="/dashboard/admin"
            className="h-[40px] px-4 flex items-center gap-1.5 text-md rounded-md !text-white hover:bg-[#4A121A] transition"
          >
            <MdDashboard className="text-lg" />
            <span>Tableau de bord</span>
          </Link>

          <span className="mx-3 h-4 w-px bg-white" />

          <Link
            href="/dashboard/gestion"
            className="h-[40px] px-4 flex items-center gap-1.5 text-md rounded-md !text-white hover:bg-[#4A121A] transition"
          >
            <MdManageAccounts className="text-lg" />
            <span>Gestion</span>
          </Link>
        </>
      ) : (
        <>
          <Link
            href="/favorites"
            className="h-[40px] px-4 flex items-center gap-1.5 text-md rounded-md !text-white hover:bg-[#4A121A] transition"
          >
            <MdFavorite className="text-lg" />
            <span>Favoris</span>
          </Link>

          <span className="mx-3 h-4 w-px bg-white" />
        </>
      )}

      {isClient && (
        <>
          <Link
            href="/cart"
            className="h-[40px] px-4 relative flex items-center gap-1.5 text-md rounded-md !text-white hover:bg-[#4A121A] transition"
          >
            <MdShoppingCart className="text-lg" />
            {cartCount > 0 && (
              <span className="absolute -top-2 -right-2 rounded-full bg-[#FFC107] px-1.5 py-0.5 text-[10px] font-semibold text-[#4A121A]">
                {cartCountLabel}
              </span>
            )}
            <span>Panier</span>
          </Link>

          <span className="mx-3 h-4 w-px bg-white" />
        </>
      )}

      {!isAdminSupport && (
        <Link
          href="/orders"
          className="h-[40px] px-4 flex items-center gap-1.5 text-md !text-white rounded-md hover:bg-[#4A121A] transition"
        >
          <MdShoppingBag className="text-lg" />
          <span>Commandes</span>
        </Link>
      )}

      {canCreateListing && (
        <button
          onClick={onOpenListingModal}
          className="ml-2 hidden lg:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-[#FAF6F4] hover:bg-[#4A121A] text-[#4A121A] hover:text-white text-sm font-semibold transition"
        >
          <MdAdd className="text-base" />
          Ajouter un article
        </button>
      )}
    </div>
  );
}

export default memo(DesktopActions);
