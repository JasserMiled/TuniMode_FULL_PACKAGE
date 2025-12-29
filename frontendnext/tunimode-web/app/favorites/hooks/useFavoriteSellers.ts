"use client";

import { useMemo } from "react";

import { FavoriteCollections } from "@/src/models/Favorite";
import { User } from "@/src/models/User";

import { extractUniqueSellers } from "@/app/favorites/domain/favorites";

export const useFavoriteSellers = (
  pages: FavoriteCollections[] | undefined
): User[] =>
  useMemo(() => extractUniqueSellers(pages), [pages]);
