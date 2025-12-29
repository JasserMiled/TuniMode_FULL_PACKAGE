"use client";

import { useMemo } from "react";

import { FavoriteCollections } from "@/src/models/Favorite";
import { Listing } from "@/src/models/Listing";

import { extractListings } from "@/app/favorites/domain/favorites";

export const useFavoriteListings = (
  pages: FavoriteCollections[] | undefined
): Listing[] =>
  useMemo(() => extractListings(pages), [pages]);
