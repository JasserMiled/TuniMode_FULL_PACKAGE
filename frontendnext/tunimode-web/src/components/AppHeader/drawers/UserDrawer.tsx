"use client";

import { memo } from "react";

import Link from "next/link";

import Drawer from "@/src/components/Drawer";
import type { User } from "@/src/models/User";
import {
  MdBarChart,
  MdManageAccounts,
  MdDashboard,
  MdFavorite,
  MdListAlt,
  MdLogout,
  MdPerson,
  MdSettings,
  MdShoppingBag,
} from "react-icons/md";

type UserDrawerProps = {
  open: boolean;
  onClose: () => void;
  onLogout: () => void | Promise<void>;
  user: User;
  canCreateListing: boolean;
  canAccessAdminDashboard: boolean;
  canAccessSupportPanel: boolean;
  isAdminSupport: boolean;
};

function UserDrawer({
  open,
  onClose,
  onLogout,
  user,
  canCreateListing,
  canAccessAdminDashboard,
  canAccessSupportPanel,
  isAdminSupport,
}: UserDrawerProps) {
  if (!user) return null;

  return (
    <Drawer open={open} onClose={onClose} side="right" title="Mon compte">
      <nav className="py-4">
        <ul className="space-y-1">
          <li>
            <Link
              href={`/profile/${user.id}`}
              onClick={onClose}
              className="flex items-center gap-3 px-4 py-3 hover:bg-neutral-100"
            >
              <MdPerson className="text-xl" />
              Mon profil
            </Link>
          </li>

          {!isAdminSupport && (
            <li>
              <Link
                href="/favorites"
                onClick={onClose}
                className="flex items-center gap-3 px-4 py-3 hover:bg-neutral-100"
              >
                <MdFavorite className="text-xl" />
                Mes favoris
              </Link>
            </li>
          )}

          {canAccessAdminDashboard && (
            <li>
              <Link
                href="/dashboard/admin"
                onClick={onClose}
                className="flex items-center gap-3 px-4 py-3 hover:bg-neutral-100"
              >
                <MdDashboard className="text-xl" />
                Tableau de bord
              </Link>
            </li>
          )}

          {canAccessSupportPanel && (
            <li>
              <Link
                href="/dashboard/gestion"
                onClick={onClose}
                className="flex items-center gap-3 px-4 py-3 hover:bg-neutral-100"
              >
                <MdManageAccounts className="text-xl" />
                Gestion
              </Link>
            </li>
          )}

          {canCreateListing && (
            <>
              <li>
                <Link
                  href="/dashboard/listings"
                  onClick={onClose}
                  className="flex items-center gap-3 px-4 py-3 hover:bg-neutral-100"
                >
                  <MdListAlt className="text-xl" />
                  Mes annonces
                </Link>
              </li>

              <li>
                <Link
                  href="/dashboard/stats"
                  onClick={onClose}
                  className="flex items-center gap-3 px-4 py-3 hover:bg-neutral-100"
                >
                  <MdBarChart className="text-xl" />
                  Statistiques
                </Link>
              </li>
            </>
          )}

          {!isAdminSupport && (
            <li>
              <Link
                href="/orders"
                onClick={onClose}
                className="flex items-center gap-3 px-4 py-3 hover:bg-neutral-100"
              >
                <MdShoppingBag className="text-xl" />
                Mes commandes
              </Link>
            </li>
          )}

          <li>
            <Link
              href="/account/settings"
              onClick={onClose}
              className="flex items-center gap-3 px-4 py-3 hover:bg-neutral-100"
            >
              <MdSettings className="text-xl" />
              Paramètres
            </Link>
          </li>

          <li className="border-t mt-2 pt-2">
            <button
              onClick={() => void onLogout()}
              className="flex items-center gap-3 w-full px-4 py-3 text-red-600 hover:bg-neutral-100"
            >
              <MdLogout className="text-xl" />
              Se déconnecter
            </button>
          </li>
        </ul>
      </nav>
    </Drawer>
  );
}

export default memo(UserDrawer);
