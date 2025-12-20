"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { Listing } from "@/src/models/Listing";
import { useRouter, useSearchParams } from "next/navigation";
import { useSearch } from "@/src/context/SearchContext";
import { useAuth } from "@/src/context/AuthContext";
import AppHeader from "@/src/components/AppHeader";
import ListingCard from "@/src/components/ListingCard";
import ListingsGrid from "@/src/components/ListingsGrid";
import { listingsClient } from "@/src/services/listingsClient";

export default function HomePage() {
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
  const [listings, setListings] = useState<Listing[]>([]);
  const [hasMore, setHasMore] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const PAGE_SIZE = 16;
  const [page, setPage] = useState(0);



  const fetchPage = async (pageToLoad: number, currentCount: number) => {
    const remaining = HOME_MAX - currentCount;
    if (remaining <= 0) {
      setHasMore(false);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const limit = Math.min(PAGE_SIZE, remaining);

      const data = await listingsClient.fetchListings({
		  
        query: query || undefined,
        limit,
        offset: pageToLoad * PAGE_SIZE,
      });

      setListings((prev) => (pageToLoad === 0 ? data : [...prev, ...data]));

      const newCount = currentCount + data.length;
      const reachedHomeCap = newCount >= HOME_MAX;
      const moreFromApi = data.length === limit;
      setHasMore(moreFromApi && !reachedHomeCap);
    } catch (e: any) {
      console.error("API ERROR:", e);
      setError(e.message ?? "Erreur");
      setHasMore(false);
    } finally {
      setLoading(false);
    }
  };


  const handleLoadMore = async () => {
    if (loading || !hasMore) return;

    const next = page + 1;
    setPage(next);
    await fetchPage(next, listings.length);
  };
 

  // ✅ FIXED: Proper dependency handling (no more cascading renders)
  useEffect(() => {
    let isMounted = true;

    // reset pagination when query changes
    setListings([]);
    setPage(0);
    setHasMore(false);
    (async () => {
      if (!isMounted) return;
      await fetchPage(0, 0);
    })();

    return () => {
      isMounted = false;
    };
  }, [query]);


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

  return (
    <main className="bg-white min-h-screen">
      {/* ✅ HEADER GLOBAL */}
      <AppHeader />

      {/* ✅ BANNER */}
      <section
        className="w-full h-[420px] bg-center bg-cover"
        style={{ backgroundImage: "url('/banner.jpg')", backgroundSize: "100%"  }}
      >
        <div className="w-full h-full bg-black/20"></div>
      </section>

      {/* ✅ LISTINGS */}
<section className="w-full px-6 pt-16 pb-12">
<div className="max-w-6xl mx-auto">
    <div className="mb-6">
      <h2 className="text-2xl font-bold text-neutral-900">
        Derniers articles mis en ligne
      </h2>
      <p className="text-sm text-neutral-600 mt-1">
        Choisis tes prochaines trouvailles parmi des milliers de vêtements et accessoires.
      </p>
    </div>

    {loading && (
      <div className="py-6 text-neutral-600">
        Chargement...
      </div>
    )}

    {error && (
      <div className="py-6 text-red-600">
        {error}
      </div>
    )}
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


{hasMore && !error && (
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
