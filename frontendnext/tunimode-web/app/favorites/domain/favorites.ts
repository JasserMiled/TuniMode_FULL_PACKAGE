import { FavoriteCollections } from "@/src/models/Favorite";
import { Listing } from "@/src/models/Listing";
import { User } from "@/src/models/User";

export const extractListings = (
  pages: FavoriteCollections[] | undefined
): Listing[] => {
  if (!pages) {
    return [];
  }

  return pages.flatMap((page) => page.listings);
};

export const extractUniqueSellers = (
  pages: FavoriteCollections[] | undefined
): User[] => {
  if (!pages) {
    return [];
  }

  const map = new Map<number, User>();

  pages.forEach((page) => {
    page.sellers.forEach((seller) => {
      if (!map.has(seller.id)) {
        map.set(seller.id, seller);
      }
    });
  });

  return Array.from(map.values());
};
