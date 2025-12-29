"use client";

import { memo, useMemo } from "react";
import { FaHeart } from "react-icons/fa";

import VendorCard from "@/src/components/VendorCard";
import { User } from "@/src/models/User";

type SellersFavoritesProps = {
  sellers: User[];
  onRemoveSeller: (sellerId?: number | null) => void;
};

const SellersFavoritesComponent = ({
  sellers,
  onRemoveSeller,
}: SellersFavoritesProps) => {
  const isEmpty = sellers.length === 0;

  const sellersContent = useMemo(() => {
    if (isEmpty) {
      return (
        <p className="text-neutral-500 py-6">
          Aucun vendeur enregistré en favori.
        </p>
      );
    }

    return (
      <div className="space-y-4">
        {sellers.map((seller) => (
          <div key={seller.id} className="relative">
            <VendorCard
              userId={seller.id}
              sellerId={seller.sellerId ?? undefined}
              name={seller.name}
              avatarUrl={seller.avatarUrl}
              address={seller.address ?? null}
              padding="p-4"
            />

            <button
              onClick={(event) => {
                event.stopPropagation();
                onRemoveSeller(seller.sellerId);
              }}
              className="absolute top-4 right-4 text-red-600 hover:scale-110 transition"
              title="Retirer ce vendeur"
            >
              <FaHeart size={20} />
            </button>
          </div>
        ))}
      </div>
    );
  }, [isEmpty, onRemoveSeller, sellers]);

  return sellersContent;
};

export const SellersFavorites = memo(SellersFavoritesComponent);
