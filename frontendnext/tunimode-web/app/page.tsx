"use client";

import { Suspense, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useSearch } from "@/src/context/SearchContext";
import AppHeader from "@/src/components/AppHeader";
import HomeFooter from "@/src/components/HomeFooter";
import ListingsCarousel from "@/src/components/ListingsCarousel";
import { useInfiniteQuery } from "@tanstack/react-query";
import { queryKeys } from "@/src/services/queryKeys";
import { listingsQueryOptions } from "@/src/services/queries";
import type { Listing } from "@/src/models/Listing";
import { useCategoryTree } from "@/src/hooks/useCategoryTree";
import { findCategoryIdByName } from "@/src/utils/findCategoryByName";

const HOME_MAX = 60;
const PAGE_SIZE = 16;

const CATEGORY_ITEMS = [
  { image: "/categories/femme.png", label: "Femmes" },
  { image: "/categories/homme.png", label: "Hommes" },
  { image: "/categories/enfant.png", label: "Enfant" },
  { image: "/categories/maison.png", label: "Maison & Déco" },
];

function HomePageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { setSearch, lastSearch } = useSearch();
  const { categories, loading: categoriesLoading } = useCategoryTree();

  // ✅ Query initial depuis l'URL (safe hydration)
  const initialQuery = useMemo(
    () => searchParams.get("q") ?? "",
    [searchParams]
  );

  const [query, setQuery] = useState(initialQuery);

  const {
    data,
    error,
    isFetching,
    isFetchingNextPage,
    fetchNextPage,
    hasNextPage,
  } = useInfiniteQuery<Listing[]>({
    ...listingsQueryOptions({ query: query || undefined, limit: PAGE_SIZE }),
    initialPageParam: 0,
    getNextPageParam: (lastPage, pages) => {
      const loaded = pages.flat().length;
      if (loaded >= HOME_MAX) return undefined;
      if (lastPage.length < PAGE_SIZE) return undefined;
      return loaded;
    },
    queryKey: queryKeys.listings({ query: query || undefined }),
  });

  const listings = data?.pages.flat() ?? [];
  const last20Listings = listings.slice(0, 20);

  const loading = isFetching && !isFetchingNextPage;
  const fetchError = error instanceof Error ? error.message : null;

  const handleSearch = () => {
    const trimmed = query.trim();
    if (!trimmed) return;

    const filters = { ...lastSearch, query: trimmed };
    setSearch(filters);

    router.push(`/search/results?query=${encodeURIComponent(trimmed)}`);
  };

  return (
    <main className="bg-background text-foreground min-h-screen">
      {/* HEADER */}
      <AppHeader />

      {/* BANNER */}
      <section
        className="w-full h-[240px] sm:h-[300px] md:h-[380px] lg:h-[420px] bg-no-repeat bg-cover"
        style={{
          backgroundImage: "url('/banner.jpg')",
          backgroundPosition: "center 60%",
        }}
      >
        <div className="w-full h-full bg-black/20" />
      </section>

      {/* LISTINGS */}
<section className="relative w-full pt-8 pb-12">
          <div className="max-w-[110rem]  mx-auto">
		
          {loading && <div className="py-6 text-neutral-600">Chargement...</div>}
          {fetchError && <div className="py-6 text-red-600">{fetchError}</div>}

          <ListingsCarousel listings={last20Listings} />
        </div>
</section>

     {/* CATEGORIES */}
<section className="w-full px-4 sm:px-6 -mt-6">
  <div className="max-w-[110rem] mx-auto">
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 sm:gap-6">
      {CATEGORY_ITEMS.map((item) => {
        const categoryId = findCategoryIdByName(categories, item.label);

        return (
          <Link
            key={item.label}
            href={
              categoryId
                ? `/search/results?category_id=${categoryId}`
                : "#"
            }
            onClick={(e) => {
              if (!categoryId) e.preventDefault();
            }}
            className={`group relative block overflow-hidden rounded-xl ${
              categoriesLoading ? "opacity-70 pointer-events-none" : ""
            }`}
          >
            {/* Image */}
            <div className="relative aspect-[5/3] w-full">
              <img
                src={item.image}
                alt={item.label}
                className="absolute inset-0 h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
              />
            </div>

            {/* Overlay */}
            <div className="absolute inset-0 bg-black/30 group-hover:bg-black/40 transition" />
          </Link>
        );
      })}
    </div>
  </div>
</section>

      {/* 🔎 DEBUG BREAKPOINT (DEV ONLY) */}
      <div className="fixed bottom-4 right-4 z-50 bg-black text-white text-xs px-3 py-1 rounded">
        <span className="block sm:hidden">base</span>
        <span className="hidden sm:block md:hidden">sm</span>
        <span className="hidden md:block lg:hidden">md</span>
        <span className="hidden lg:block xl:hidden">lg</span>
        <span className="hidden xl:block">xl</span>
      </div>
      <HomeFooter />
    </main>
  );
}

export default function HomePage() {
  return (
    <Suspense fallback={null}>
      <HomePageContent />
    </Suspense>
  );
}
