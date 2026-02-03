"use client";

import Link from "next/link";
import type { Listing } from "@/src/models/Listing";
import { useAuth } from "@/src/context/AuthContext";
import NewListingHeader from "@/src/components/listings/new/NewListingHeader";
import NewListingForm from "@/src/components/listings/new/NewListingForm";

type NewListingModalProps = {
  open: boolean;
  onClose: () => void;
  onSuccess?: () => void;
  listing?: Listing | null;
};

export default function NewListingModal({
  open,
  onClose,
  onSuccess,
  listing,
}: NewListingModalProps) {
  const { user } = useAuth();

  if (!open) return null;

  const isSeller = Boolean(user && user.role === "seller");
  const isEditMode = Boolean(listing);
  const isRepublishMode = Boolean(listing?.isDeleted);

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center bg-black/50 py-6 overflow-y-auto">
      <div className="relative w-full max-w-2xl min-h-[80vh]">
        <div className="absolute -top-2 right-0">
          <button
            type="button"
            onClick={onClose}
            className="rounded-full bg-white shadow p-2 hover:bg-neutral-100"
            aria-label="Fermer la fenêtre"
          >
            ✕
          </button>
        </div>
        <div className="bg-white rounded-xl shadow-2xl border border-neutral-200 overflow-hidden">
          <div className="max-h-[95vh] overflow-y-auto p-6">
            {!user && (
              <div className="space-y-3">
                <h1 className="text-2xl font-semibold">Espace réservé</h1>
                <p>Connectez-vous avec un compte vendeur pour créer une annonce.</p>
                <div className="flex gap-3">
                  <Link href="/auth/login" className="px-4 py-2 bg-blue-600 text-white rounded-lg">
                    Connexion
                  </Link>
                  <Link href="/auth/register" className="px-4 py-2 border border-neutral-300 rounded-lg">
                    Créer un compte
                  </Link>
                </div>
              </div>
            )}

            {user && !isSeller && (
              <div className="space-y-3">
                <h1 className="text-2xl font-semibold">Accès réservé</h1>
                <p>Seuls les vendeurs peuvent publier une annonce.</p>
                <Link href="/" className="text-blue-600 underline">
                  Retour à l&apos;accueil
                </Link>
              </div>
            )}

            {user && isSeller && (
              <div className="space-y-4">
                <NewListingHeader
                  isEditMode={isEditMode}
                  isRepublishMode={isRepublishMode}
                />
                <NewListingForm
                  open={open}
                  listing={listing}
                  onClose={onClose}
                  onSuccess={onSuccess}
                  isEditMode={isEditMode}
                  isRepublishMode={isRepublishMode}
                />
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
