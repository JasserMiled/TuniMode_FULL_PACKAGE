import React from "react";
import { FaHeart } from "react-icons/fa";
import VendorCard from "@/src/components/VendorCard";
import { User } from "@/src/models/User";

type SellerCardBoxProps = {
  seller: User | undefined;
  listingSellerId?: number;
  isFavoriteSeller: boolean;
  onToggleFavorite: () => void;
};

export default function SellerCardBox({
  seller,
  listingSellerId,
  isFavoriteSeller,
  onToggleFavorite,
}: SellerCardBoxProps) {
  return (
    <div className="relative mt-7 hover:shadow-lg">
      <button
        onClick={onToggleFavorite}
        className="absolute top-2 right-2 z-10 hover:scale-110 transition"
        aria-label="Favori vendeur"
      >
        <FaHeart
          size={22}
          className={
            isFavoriteSeller
              ? "text-red-500"
              : "text-gray-200 hover:text-gray-600"
          }
        />
      </button>

      {seller && (
        <VendorCard
          userId={seller.id}
          sellerId={seller.sellerId ?? listingSellerId ?? undefined}
          name={seller.name}
          avatarUrl={seller.avatarUrl}
          rating={seller.rating}
          reviewsCount={seller.reviewsCount}
        />
      )}
    </div>
  );
}
