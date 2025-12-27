"use client";

import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useSearch } from "@/src/context/SearchContext";
import { useAuth } from "@/src/context/AuthContext";
import AppHeader from "@/src/components/AppHeader";
import ListingsGrid from "@/src/components/ListingsGrid";
import HomeFooter from "@/src/components/HomeFooter";
import { useInfiniteQuery } from "@tanstack/react-query";
import { queryKeys } from "@/src/services/queryKeys";
import { listingsQueryOptions } from "@/src/services/queries";
import type { Listing } from "@/src/models/Listing";
import { useCategoryTree } from "@/src/hooks/useCategoryTree";
import { findCategoryIdByName } from "@/src/utils/findCategoryByName";
function HomePageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { setSearch, lastSearch } = useSearch();
  const { user, logout } = useAuth();

  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  // ✅ Optimized initial query (prevents hydration mismatch & extra renders)
  const initialQuery = useMemo(() => {
    return searchParams.get("q") ?? "";
  }, [searchParams]);

  const [query, setQuery] = useState(initialQuery);
  const HOME_MAX = 60;
  const PAGE_SIZE = 16;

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
      const loaded = pages.reduce((sum, page) => sum + page.length, 0);
      const reachedCap = loaded >= HOME_MAX;
      const hasMoreFromApi = lastPage.length === PAGE_SIZE;
      if (reachedCap || !hasMoreFromApi) return undefined;
      return loaded;
    },
    queryKey: queryKeys.listings({ query: query || undefined }),
  });

  const listings = (data?.pages ?? []).flat();
  const hasMore = (hasNextPage ?? false) && listings.length < HOME_MAX;
  const loading = isFetching && !isFetchingNextPage;
  const fetchError = error instanceof Error ? error.message : null;

  const handleLoadMore = async () => {
    if (!hasMore || isFetchingNextPage) return;
    await fetchNextPage();
  };

  // ✅ Safe outside-click handler
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setMenuOpen(false);
      }
    };

    if (menuOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [menuOpen]);

  const handleSearch = () => {
    const trimmed = query.trim();
    if (!trimmed) return;

    const filters = { ...lastSearch, query: trimmed };
    setSearch(filters);

    router.push(`/search/results?query=${encodeURIComponent(trimmed)}`);
  };

  const handleOpenFilters = () => {
    const trimmed = query.trim();
    const filters = { ...lastSearch, query: trimmed };
    setSearch(filters);

    const targetUrl = trimmed
      ? `/search/results?query=${encodeURIComponent(trimmed)}`
      : "/search/results";

    router.push(targetUrl);
  };
const { categories, loading: categoriesLoading } = useCategoryTree();

const items = [
  { image: "/categories/femme.png", label: "Femmes" },
  { image: "/categories/homme.png", label: "Hommes" },
  { image: "/categories/enfant.png", label: "Enfant" },
  { image: "/categories/maison.png", label: "Maison & Déco" },
];
  return (
    <main className="bg-background text-foreground min-h-screen">
      {/* ✅ HEADER GLOBAL */}
      <AppHeader />

      {/* ✅ BANNER */}
      <section
        className="
    w-full
    h-[240px]
    sm:h-[300px]
    md:h-[380px]
    lg:h-[420px]
    bg-no-repeat bg-cover
  "
        style={{
          backgroundImage: "url('/banner.jpg')",
          backgroundPosition: "center 60%", // 👈 déplace l’image verticalement
        }}
      >
        <div className="w-full h-full bg-black/20"></div>
      </section>
{/* ✅ CATEGORIES */} 
<section className="w-full mt-12 relative z-10 px-4 sm:px-6">
  <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 sm:gap-6">
    {items.map((item) => {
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
          <div className="relative aspect-[4/3] w-full">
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
</section>



      {/* ✅ LISTINGS */}
      <section className="w-full px-6 pt-16 pb-12">
        <div className="max-w-6xl mx-auto">
          <div className="mb-6">
            <h2 className="text-2xl font-bold text-neutral-900">
              Derniers articles mis en ligne
            </h2>
            <p className="text-sm text-neutral-600 mt-1">
              Choisis tes prochaines trouvailles parmi des milliers de vêtements et
              accessoires.
            </p>
          </div>

          {loading && <div className="py-6 text-neutral-600">Chargement...</div>}

          {fetchError && <div className="py-6 text-red-600">{fetchError}</div>}
          <ListingsGrid
            listings={listings}
            columns={{
              base: 2,
              sm: 2,
              md: 3,
              lg: 4,
              xl: 4,
            }}
          />

          {hasMore && !fetchError && (
            <div className="flex justify-center mt-10">
              <button
                onClick={handleLoadMore}
                disabled={loading}
                className="
        px-6 py-3 rounded-full
        border border-neutral-900
        text-neutral-900 font-medium
        hover:bg-neutral-900 hover:text-white
        transition
        disabled:opacity-50
      "
              >
                {loading ? "Chargement..." : "Voir plus"}
              </button>
            </div>
          )}
        </div>
      </section>
      <HomeFooter />
      {/* 🔎 DEBUG BREAKPOINT (DEV ONLY) */}
      <div className="fixed bottom-4 right-4 z-50 bg-black text-white text-xs px-3 py-1 rounded">
        <span className="block sm:hidden">base</span>
        <span className="hidden sm:block md:hidden">sm</span>
        <span className="hidden md:block lg:hidden">md</span>
        <span className="hidden lg:block xl:hidden">lg</span>
        <span className="hidden xl:block">xl</span>
      </div>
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
